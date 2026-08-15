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
    
    # Layer 3: Output Layer (20 neurons for 20 crops, Softmax for percentages)
    Dense(20, activation='softmax')
])

# sparse_categorical_crossentropy is used because our labels are integers (0-21)
optimizer = tf.keras.optimizers.Adam(learning_rate=0.03)
model.compile(optimizer=optimizer, loss='sparse_categorical_crossentropy', metrics=['accuracy'])

history = model.fit(x_train, y_train, epochs=100, batch_size = 32)

loss, accuracy = model.evaluate(x_test, y_test)
print(f"Overall ANN Accuracy: {accuracy*100:.4f}")

#=====================================================================================
# Prediction Data
#=====================================================================================
# prediction_data1 = [[78, 48, 20, 22.5, 65.2, 6.3, 85]] # maize
# prediction_data2 = [[90, 40, 18, 25.0, 60.5, 6.0, 95]] # maize
prediction_data3 = [[20.99, 47.28, 19.87, 29, 90.13, 6.72, 48.4]] # maize
prediction_data4 = [[85, 45, 15, 24.2, 63.7, 5.8, 105]] # maize
prediction_data5 = [[72, 50, 22, 23.0, 68.4, 6.2, 90]] # maize
scaled_prediction = sc.transform(prediction_data3)

# The model outputs a 2D array of probabilities. 
# We extract the first row [0] to get our 22 percentages.
predicted_probabilities = model.predict(scaled_prediction)[0]
# print(predicted_probabilities)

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

# =====================================================================================
# What other crop do u want to grow?
# Only conditions such as N,P,K,pH will be given as changable output.
# Weather conditions such as Temp and Humidity cannot be changed so...
# be vary. (or we could show that too but be compared with future climatic conditions?)
# =====================================================================================

target_crop = input("What crop do u want to grow?:").lower()
target_data = dataset[dataset.iloc[:, -1] == target_crop]

if target_data.empty:
    print(f"Crop '{target_crop}' not found in the dataset.")
else:
    ideal_conditions = target_data.iloc[:, :-1].mean().values    
    current_conditions = np.array(prediction_data3[0])
    required_changes = ideal_conditions - current_conditions
    feature_names = dataset.columns[:-1]
    
    for i in range(len(feature_names)):
        changes = required_changes[i]
        increase_or_decrease = "Increase by" if changes > 0 else "Decrease by"

        print(f"---- {feature_names[i]} ----")
        print(f"Current Conditions: {current_conditions[i]:.4f}")
        print(f"Ideal Conditions: {ideal_conditions[i]:.4f}")
        print(f"Needed Changes: {increase_or_decrease} {abs(changes):.4f}")

    