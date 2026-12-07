from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, hashlib, secrets, time

app = Flask(__name__)
CORS(app)
DB = "smartstock.db"

# Demonstration data only. Replace with a permitted NSE/BSE market-data API.
STOCKS = [
    {"symbol":"RELIANCE","name":"Reliance Industries","price":1280.0,"change":12.5,"change_pct":0.99,"volume":1250000,"open":1268,"high":1292,"low":1260},
    {"symbol":"TCS","name":"Tata Consultancy Services","price":3420.0,"change":-18.0,"change_pct":-0.52,"volume":540000,"open":3440,"high":3450,"low":3402},
    {"symbol":"INFY","name":"Infosys","price":1580.0,"change":8.0,"change_pct":0.51,"volume":760000,"open":1572,"high":1592,"low":1565},
    {"symbol":"HDFCBANK","name":"HDFC Bank","price":1715.0,"change":-4.5,"change_pct":-0.26,"volume":880000,"open":1720,"high":1730,"low":1704},
    {"symbol":"WIPRO","name":"Wipro","price":460.0,"change":5.0,"change_pct":1.10,"volume":430000,"open":455,"high":465,"low":452},
]
HISTORY = {
 "RELIANCE":[1200,1210,1198,1225,1230,1220,1245,1238,1260,1280],
 "TCS":[3500,3480,3495,3460,3450,3470,3440,3435,3438,3420],
 "INFY":[1510,1525,1518,1540,1530,1550,1542,1560,1572,1580],
 "HDFCBANK":[1690,1705,1698,1710,1722,1718,1730,1725,1720,1715],
 "WIPRO":[430,435,432,440,438,445,450,448,455,460]
}

def db():
    con=sqlite3.connect(DB)
    con.execute("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, mobile TEXT, salt TEXT, password_hash TEXT)")
    con.commit()
    return con

def hash_pw(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 150000).hex()

@app.get("/api/health")
def health(): return jsonify(status="ok", data_mode="DEMO")

@app.get("/api/stocks")
def stocks():
    q=request.args.get("q","").lower()
    rows=[s for s in STOCKS if q in s["symbol"].lower() or q in s["name"].lower()]
    return jsonify(rows)

@app.get("/api/stocks/<symbol>")
def stock_detail(symbol):
    s=next((x for x in STOCKS if x["symbol"]==symbol.upper()),None)
    if not s: return jsonify(error="Stock not found"),404
    return jsonify({**s,"history":HISTORY.get(s["symbol"],[]),"data_label":"DEMO DATA"})

@app.post("/api/register")
def register():
    d=request.get_json(force=True)
    name=d.get("name","").strip(); email=d.get("email","").strip().lower()
    mobile=d.get("mobile","").strip(); password=d.get("password","")
    if not name or not email or len(password)<8:
        return jsonify(error="Enter name, email and a password of at least 8 characters."),400
    salt=secrets.token_hex(16)
    try:
        con=db()
        con.execute("INSERT INTO users(name,email,mobile,salt,password_hash) VALUES(?,?,?,?,?)",
                    (name,email,mobile,salt,hash_pw(password,salt)))
        con.commit(); con.close()
        return jsonify(message="Account created. Please log in.")
    except sqlite3.IntegrityError:
        return jsonify(error="An account with this email already exists."),409

@app.post("/api/login")
def login():
    d=request.get_json(force=True); email=d.get("email","").strip().lower(); password=d.get("password","")
    con=db(); row=con.execute("SELECT name,salt,password_hash FROM users WHERE email=?",(email,)).fetchone(); con.close()
    if not row or hash_pw(password,row[1]) != row[2]:
        return jsonify(error="Incorrect email or password."),401
    return jsonify(message="Login successful",name=row[0])

@app.get("/api/algorithms/<symbol>")
def algorithms(symbol):
    prices=HISTORY.get(symbol.upper())
    if not prices: return jsonify(error="No demonstration history for this stock"),404
    # Daily changes; Kadane finds the best contiguous sum of daily changes.
    changes=[prices[i]-prices[i-1] for i in range(1,len(prices))]
    best_sum=cur=0; start=best_start=best_end=0; temp=0
    for i,x in enumerate(changes):
        if cur+x < 0: cur=0; temp=i+1
        else:
            cur += x
            if cur > best_sum: best_sum=cur; best_start=temp; best_end=i
    # Brute force best single buy then sell.
    best=0; buy=sell=0
    for i in range(len(prices)):
        for j in range(i+1,len(prices)):
            if prices[j]-prices[i] > best: best=prices[j]-prices[i]; buy=i; sell=j
    return jsonify({
      "symbol":symbol.upper(),"prices":prices,"daily_changes":changes,
      "brute_force":{"max_profit":best,"buy_index":buy,"sell_index":sell,"time_complexity":"O(n^2)"},
      "kadane":{"max_gain":best_sum,"start_change_index":best_start,"end_change_index":best_end,"time_complexity":"O(n)"},
      "selection_sort_ascending":sorted(STOCKS,key=lambda x:x["price"]),
      "divide_conquer_note":"Use the maximum-subarray divide-and-conquer implementation on daily changes for comparison.",
      "dynamic_programming_note":"Multi-transaction profit analysis can be added with a user-selected transaction limit."
    })

if __name__=="__main__":
    db()
    app.run(debug=True, port=5000)
