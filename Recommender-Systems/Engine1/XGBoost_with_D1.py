import numpy as np
import pandas as pd

import os
from dotenv import load_dotenv
load_dotenv()
D1 = os.getenv('DATASET1')

dataset = pd.read_csv(D1)

x = dataset.iloc[:, :-1].values
y = dataset.iloc[:, -1].values

from sklearn.preprocessing import LabelEncoder
le = LabelEncoder()
y_encoded = le.fit_transform(y)

from sklearn.model_selection import train_test_split, cross_val_score
x_train,x_test,y_train,y_test = train_test_split(x, y_encoded, test_size=0.2, random_state=0)

from sklearn.preprocessing import StandardScaler
sc = StandardScaler()
x_train = sc.fit_transform(x_train)
x_test = sc.fit_transform(x_test)

from xgboost import XGBClassifier
clf = XGBClassifier()
clf.fit(x_train, y_train)
y_pred = clf.predict(x_test)

from sklearn.metrics import confusion_matrix, accuracy_score
cm = confusion_matrix(y_test, y_pred)
accuracy = accuracy_score(y_test, y_pred)
cvs = cross_val_score(estimator=clf, X=x_train, y=y_train, cv=10)

# print(cm)

print("Overall Accuracy:",accuracy)
print("CVS Mean/Accuracy:", cvs.mean())
print("CVS STD:", cvs.std())


#Prediction
prediction = [[7, 77, 18, 20.55, 60.54, 6.65, 191.08]]
scaled_prediction = sc.transform(prediction)
predicted = clf.predict(scaled_prediction)
print(le.inverse_transform(predicted))