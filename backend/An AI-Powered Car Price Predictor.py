import pandas as pd
import numpy as np

p = pd.read_csv("C://Users//msath//Downloads//Car_Price_Prediction.csv")

print(p)

x = p[["Engine Size","Year","Mileage"]]
y = p["Price"] 


from sklearn.model_selection import train_test_split

x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42)

from sklearn.linear_model import LinearRegression

model = LinearRegression()
model.fit(x_train, y_train)

y_pred = model.predict(x_test)

import joblib  # Or you can use import pickle

# Save the trained model (assuming your model variable is named 'model')
joblib.dump(model, 'car_price_model.pkl')

model = joblib.load('car_price_model.pkl')