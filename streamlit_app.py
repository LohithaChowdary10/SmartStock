
import streamlit as st
import pandas as pd

st.set_page_config(
    page_title="SmartStock",
    page_icon="📈",
    layout="wide"
)

st.title("📈 SmartStock")
st.subheader("Stock Market Monitoring & DAA Algorithm Analysis")

menu = st.sidebar.selectbox(
    "Navigation",
    ["Login", "Register", "Dashboard",
     "Stock Explorer", "DAA Analysis", "Buy & Sell Analysis"]
)

stocks = pd.DataFrame({
    "Company": ["Reliance", "TCS", "Infosys", "Wipro"],
    "Price": [1250, 3400, 1800, 290],
    "Change (%)": [2.5, 1.2, -0.8, 0.5]
})

if menu == "Login":
    st.header("Login")
    email = st.text_input("Email")
    password = st.text_input("Password", type="password")
    if st.button("Login"):
        st.info("Login authentication will be connected next.")

elif menu == "Register":
    st.header("Create Account")
    name = st.text_input("Full Name")
    email = st.text_input("Email")
    password = st.text_input("Password", type="password")
    confirm = st.text_input("Confirm Password", type="password")
    if st.button("Register"):
        if password == confirm and password:
            st.success("Registration form completed!")
        else:
            st.error("Passwords do not match.")

elif menu == "Dashboard":
    st.header("Market Dashboard")
    c1, c2, c3 = st.columns(3)
    c1.metric("Companies", "4")
    c2.metric("Top Gainer", "Reliance", "2.5%")
    c3.metric("Top Loser", "Infosys", "-0.8%")
    st.dataframe(stocks, use_container_width=True)

elif menu == "Stock Explorer":
    st.header("Stock Explorer")
    company = st.selectbox("Select Company", stocks["Company"])
    stock = stocks[stocks["Company"] == company].iloc[0]
    st.metric(company, f"₹{stock['Price']}",
              f"{stock['Change (%)']}%")
    st.caption("Illustrative demo data, not live market prices.")

elif menu == "DAA Analysis":
    st.header("Algorithm Analysis")
    prices = st.text_input(
        "Enter daily prices separated by commas",
        "100, 120, 90, 150, 130"
    )

    if st.button("Analyze"):
        try:
            arr = [float(x.strip()) for x in prices.split(",")]

            if len(arr) < 2:
                st.error("Enter at least two prices.")
            else:
                changes = [
                    arr[i] - arr[i-1]
                    for i in range(1, len(arr))
                ]

                current = best = changes[0]
                for x in changes[1:]:
                    current = max(x, current + x)
                    best = max(best, current)

                st.success(f"Maximum profit: ₹{best:.2f}")
                st.write("Daily changes:", changes)
                st.write("Algorithm: Kadane's Algorithm")

        except ValueError:
            st.error("Enter valid numbers.")

elif menu == "Buy & Sell Analysis":
    st.header("Best Buy and Sell Analysis")
    prices = st.text_input("Enter prices", "100, 120, 90, 150")

    if st.button("Find Best Trade"):
        try:
            arr = [float(x.strip()) for x in prices.split(",")]
            if len(arr) < 2:
                st.error("Enter at least two prices.")
            else:
                profit = 0
                buy = sell = 0

                for i in range(len(arr)):
                    for j in range(i + 1, len(arr)):
                        if arr[j] - arr[i] > profit:
                            profit = arr[j] - arr[i]
                            buy, sell = i, j

                st.success(f"Maximum profit: ₹{profit:.2f}")
                st.write(f"Buy on day {buy + 1}")
                st.write(f"Sell on day {sell + 1}")

        except ValueError:
            st.error("Enter valid numbers.")
