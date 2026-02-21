# Automated Rock Fragment Size Classification
## Machine Learning for Mining Operations

---

## Overview

**Automated Rock Fragment Size Classification** is a computer vision–based system designed to **detect, classify, and size rock fragments** in mining environments using camera imagery.

The system aims to:

- Improve **operational safety**
- Reduce **crusher jams and equipment damage**
- Minimize **manual intervention near heavy machinery**

This project was developed as a **Software Engineering capstone** with a strong focus on **industrial realism and safety-critical system design**.

---

## Problem Statement

In mining operations, **oversized rock fragments** can:

- Jam crushers and conveyor systems
- Cause unplanned downtime and maintenance delays
- Require manual clearing near heavy equipment, increasing safety risk

Traditional approaches rely on **operator judgment and visual inspection**, which are unreliable in dusty, low-visibility environments.

This project explores an **automated, ML-based alternative** suitable for modern mining workflows.

---

## Solution Overview

The system uses **deep learning–based object detection** to classify rocks as material moves through the handling process.

### Rock Size Classes

- Gravel
- Small
- Medium
- Large (oversized / hazardous)

Classification results are presented in a **web-based dashboard** that clearly highlights risk conditions.

---

## Machine Learning Approach

### Model
- YOLO-based object detection architecture
- Optimized for near real-time inference

### Training Data
- Simulated mining imagery
- No proprietary or live mine data used

### Data Augmentation
- Rotation and scaling
- Lighting variation
- Blur, noise, and dust simulation

### Design Goals
- High precision for **oversized rock detection**
- Robust performance under **harsh visual conditions**
- Predictable behavior for **safety-critical use**

---

## System Architecture

The system follows a **modular, full-stack architecture** designed for scalability and future integration.

### Components

**Frontend**
- Web-based interface
- Image upload and result visualization
- History view with annotated outputs

**Backend**
- Python-based REST API
- Handles inference and system logic

**Data & Storage**
- MongoDB for metadata and results
- AWS S3 for raw and annotated image storage

### Data Flow
Image / Camera Input
->
Web Interface
->
Backend API
->
ML Inference Engine
->
Results + Annotations
->
Database / Object Storage
->
Dashboard Visualization

---

## Safety and Reliability Considerations

This system was designed with **safety-first principles**:

- Reduces manual inspection near crushers
- Clearly flags oversized or hazardous material
- Handles noisy and edge-case data gracefully
- Designed for dusty, variable-lighting environments

The objective is **improved safety without sacrificing operational efficiency**.

---

## Key Features

- Automated rock size detection and classification
- Bounding box visualization with confidence scores
- Result history tracking and management
- Cloud-backed storage for scalability
- Modular design for future sensor integration

---

## Technology Stack

### Machine Learning
- Python
- PyTorch
- YOLO
- OpenCV
- NumPy

### Web & Backend
- React
- Flask (REST API)

### Cloud & Data
- AWS S3
- MongoDB

### Tooling
- CVAT (dataset labeling)
- Anaconda
- Git

---

## Capstone Context

This project was completed as part of:

**SENG 4100 – Software Engineering Capstone Project**  
Thompson Rivers University

All datasets used were **simulated**, and the system was designed to reflect **realistic mining workflows** without using proprietary mine data.

---

## Authors

**Ajay Partap Singh Ludher**  
**Almat Bolatbekov**

Software Engineering  
Thompson Rivers University

---

## Future Work

Potential extensions include:

- Live camera feed integration
- Edge deployment for low-latency inference
- Sensor fusion (vision + weight + vibration)
- Integration with Autonomous Haulage or crusher control systems
