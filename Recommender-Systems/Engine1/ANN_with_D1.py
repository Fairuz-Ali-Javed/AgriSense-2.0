import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense
from sklearn.metrics import accuracy_score

import os
from dotenv import load_dotenv
load_dotenv()
D1 = os.getenv("DATASET1")

dataset = pd.read_csv(D1)
x = dataset.iloc[:, :-1].values
y = dataset.iloc[:, -1].values

le = LabelEncoder()
y_encoded = le.fit_transform(y)

x_train, x_test, y_train, y_test = train_test_split(x, y_encoded, test_size=0.2, random_state=0)

sc = StandardScaler()
x_train = sc.fit_transform(x_train)
x_test = sc.transform(x_test) 

model = Sequential([
    # Layer 1: Input & First Hidden Layer (64 neurons, looking at the 7 features)
    Dense(64, activation='tanh', input_shape=(x_train.shape[1],)),
    
    # Layer 2: Second Hidden Layer (32 neurons)
    Dense(32, activation='relu'),
    
    # Layer 3: Output Layer (22 neurons for 22 crops, Softmax for percentages)
    Dense(22, activation='softmax')
])

# sparse_categorical_crossentropy is used because our labels are integers (0-21)
optimizer = tf.keras.optimizers.Adam(learning_rate=0.05)
model.compile(optimizer=optimizer, loss='sparse_categorical_crossentropy', metrics=['accuracy'])

history = model.fit(x_train, y_train, epochs=100, batch_size = 32)

loss, accuracy = model.evaluate(x_test, y_test)
print(f"Overall ANN Accuracy: {accuracy*100:.4f}")

#=====================================================================================
# Prediction Data
#=====================================================================================
prediction_data1 = [[78, 48, 20, 22.5, 65.2, 6.3, 85]] # maize
prediction_data2 = [[90, 40, 18, 25.0, 60.5, 6.0, 95]] # maize
prediction_data3 = [[60, 55, 25, 21.8, 70.1, 6.5, 75]] # maize
prediction_data4 = [[85, 45, 15, 24.2, 63.7, 5.8, 105]] # maize
prediction_data5 = [[72, 50, 22, 23.0, 68.4, 6.2, 90]] # maize
scaled_prediction = sc.transform(prediction_data3)

# The model outputs a 2D array of probabilities. 
# We extract the first row [0] to get our 22 percentages.
predicted_probabilities = model.predict(scaled_prediction)[0]

# np.argsort sorts from lowest to highest. 
# [::-1] reverses it so the highest probability is first.
# [:4] slices out exactly the top 4 results.
top4 = np.argsort(predicted_probabilities)[::-1][:4]

# Decode the array of integers back to an array of crop names
top4_cropnames = le.inverse_transform(top4)
# print(top4_cropnames)

print("\nTop 4 Recommended Crops")
for i in range(len(top4)):
    crop = top4_cropnames[i]
    confidence = predicted_probabilities[top4[i]] * 100 
    print(f"{i+1}. {crop} ({confidence:.2f}% match)")