import numpy as np
import pandas as pd

from dotenv import load_dotenv
import os
load_dotenv()
D2 = os.getenv("DATASET2")

dataset = pd.read_csv(D2)

x = dataset.iloc[:, :-1]
y = dataset.iloc[:, -1]

# from sklearn.compose import ColumnTransformer
# from sklearn.preprocessing import OneHotEncoder
# ct = ColumnTransformer(transformers=[('encoder', OneHotEncoder(), [""])], remainder='passthrough')
# x = np.array(ct.fit_transform(x))

from sklearn.model_selection import train_test_split
x_train,x_test,y_train,y_test = train_test_split(x, y, test_size=0.2, random_state=0)

from sklearn.preprocessing import StandardScaler
sc = StandardScaler()
x_train = sc.fit_transform(x_train)
x_test = sc.fit_transform(x_test)
#=============================

from sklearn.ensemble import RandomForestClassifier
clf = RandomForestClassifier(n_estimators=100,criterion='entropy', random_state=0)
clf.fit(x_train,y_train)
#============================================================   
prediction = [[132, 48, 218, 6.7, 0.54, 0.19, 5.59, 63.4, 56.4, 46.71, 31.04]]
scaled_prediction = sc.transform(prediction)
print(clf.predict(scaled_prediction))
y_pred = clf.predict(x_test)
# print(np.concatenate((y_pred.reshape(len(y_pred), 1), y_test.reshape(len(y_pred), 1)),1))

#============================================================
from sklearn.metrics import confusion_matrix, accuracy_score
cm = confusion_matrix(y_test, y_pred)
accuracy = accuracy_score(y_test, y_pred)

# print(cm)
print("Accuracy:",accuracy)

from sklearn.model_selection import cross_val_score
crossval = cross_val_score(estimator=clf, X=x_train, y=y_train, cv=20)
print("Mean value of cross val score:",crossval.mean())
print("STD of cross val score:",crossval.std())
