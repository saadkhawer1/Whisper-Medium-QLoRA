# Whisper QLoRA - Speech-to-Text Fine-Tuning 🎙️

![AI Internship 2026](https://img.shields.io/badge/AI_Summer_Internship-2026-8b5cf6?style=flat-square)
![Model](https://img.shields.io/badge/Model-Whisper--medium-38bdf8?style=flat-square)
![Quantization](https://img.shields.io/badge/Quantization-4--bit_NF4-10b981?style=flat-square)

This repository contains the codebase and an interactive web interface for the **Speech-to-Text Fine-Tuning with QLoRA** project, built for the AI Summer Internship 2026.

## 🎯 The Task & Objective
The objective of this task is to fine-tune the **Whisper-medium** model (~769M parameters) to accurately transcribe speech (audio → text) for a subset of non-native English speakers. The paired transcripts are provided via the **SpeechOcean762** dataset. 

Because fine-tuning a 769M parameter model conventionally requires massive compute power, this project strictly adheres to **Compute-Constrained Fine-Tuning** using the **QLoRA (Quantized Low-Rank Adaptation)** methodology. This allows the model to be trained efficiently on a free-tier Google Colab GPU (like the Tesla T4) without running out of memory.

## 📊 Dataset & Preprocessing
- **Dataset:** `mispeech/speechocean762` (Non-native English speakers).
- **Subsampling:** To accommodate time constraints, the dataset is subsampled to 180 training examples and 40 evaluation examples.
- **Resampling:** Whisper natively expects audio at a specific frequency. All audio arrays are cast and resampled to exactly **16 kHz**.
- **Data Collator & Padding:** A custom `WhisperDataCollator` is implemented to dynamically pad audio features and text tokens to the longest sequence in the batch. Crucially, padding tokens in the text labels are replaced with `-100` so the PyTorch cross-entropy loss function ignores them during backpropagation.

## 🏗️ Architecture & Technical Workflow
The training pipeline follows these specific steps:
1. **4-bit Quantization**: The base Whisper-medium model is loaded in **4-bit NF4 (NormalFloat4)** precision using `bitsandbytes` and `torch.float16` compute data types. This reduces the model's footprint from ~5GB to ~2GB.
2. **LoRA Adapters**: The base model's weights are completely frozen. Low-Rank Adapters are then injected specifically into the **decoder attention projection layers** (`q_proj`, `k_proj`, `v_proj`, `out_proj`).
3. **Trainable Parameters**: By using LoRA, we only train **~12.58M parameters** (which is just **1.62%** of the total parameters).
4. **Training Loop**: Trained over 3 epochs using the `AdamW` optimizer and a linear learning rate scheduler, with checkpoints dynamically saved to Google Drive to prevent data loss upon Colab disconnections.

## 📈 Evaluation & Results (WER)
The standard metric used for evaluation is the **Word Error Rate (WER)**. 
- **Text Normalization:** Before calculating WER, predictions and references are normalized (lowercased, punctuation stripped, and extra spaces collapsed) to prevent false-positive errors caused by formatting differences (e.g., `WE CALL IT BEAR` vs `we call it bear.`).
- The pipeline measures the **Zero-shot WER** (base model without adapters) and the **Fine-tuned WER** (with adapters enabled) to calculate both the absolute and relative improvement gained from the training.

## ⚡ Memory & Speed Benchmarking
The project includes a benchmarking script that validates the efficiency of the 4-bit QLoRA approach:
- **Peak GPU Memory (4-bit):** ~2.14 GB
- **Peak GPU Memory (fp16 full):** ~4.86 GB
This proves a massive >50% memory saving, making training highly accessible.

## 💻 Interactive Web Interface
Along with the Jupyter notebook (`Untitled8 (1).ipynb` & `Untitled8 (2).ipynb`) containing the training code, a premium, glassmorphism-styled web interface is included in this repository.

### Features of the Web UI:
- **Architecture Flowchart**: Visual representation of the QLoRA pipeline.
- **Training Dashboard**: Interactive charts visualizing Loss, WER, and Trainable Parameters.
- **Memory & Speed Analysis**: Graphical comparison of 4-bit vs fp16 memory footprints.
- **Live STT Demo**: Test the fine-tuned model directly in the browser by playing the included `sample.wav` ("We call it bear") and viewing the simulated Whisper inference.

## 🚀 How to Run the Web Interface
Simply open `index.html` in any modern web browser. No local server is required. 
```bash
# On Windows
start index.html
```

## 👨‍💻 Author
**Saad** - *AI Summer Intern 2026*
