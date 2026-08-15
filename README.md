# Whisper QLoRA - Speech-to-Text Fine-Tuning 🎙️

![AI Internship 2026](https://img.shields.io/badge/AI_Summer_Internship-2026-8b5cf6?style=flat-square)
![Model](https://img.shields.io/badge/Model-Whisper--medium-38bdf8?style=flat-square)
![Quantization](https://img.shields.io/badge/Quantization-4--bit_NF4-10b981?style=flat-square)

This repository contains the codebase and an interactive web interface for the **Speech-to-Text Fine-Tuning with QLoRA** project, built for the AI Summer Internship 2026.

## 🎯 The Task & Objective
The objective of this task is to fine-tune the **Whisper-medium** model (~769M parameters) to accurately transcribe speech (audio → text) for a subset of non-native English speakers. The paired transcripts are provided via the **SpeechOcean762** dataset. 

Because fine-tuning a 769M parameter model conventionally requires massive compute power, this project strictly adheres to **Compute-Constrained Fine-Tuning** using the **QLoRA (Quantized Low-Rank Adaptation)** methodology. This allows the model to be trained efficiently on a free-tier Google Colab GPU (like the Tesla T4) without running out of memory.

---

## 🔬 Deep Dive: Core Concepts

### 1. 4-bit Quantization (NF4)
Neural networks typically store their "weights" (knowledge) in 32-bit or 16-bit precision formats. Whisper-medium requires roughly 5GB of GPU memory just to load in 16-bit. 
We use **NF4 (NormalFloat4)**, a specialized data type developed for QLoRA. It aggressively compresses the original weights into a tiny 4-bit format without losing the fundamental structure of the knowledge. This reduces the memory footprint of Whisper from **~5GB down to ~2GB**.

### 2. What are LoRA Adapters?
Even after compressing the model, training all 769 million parameters requires immense memory to store "gradients" (the math needed to learn). 
**LoRA (Low-Rank Adaptation)** solves this by **freezing** the entire 769M parameter base model. We then attach tiny, empty neural network layers (adapters) to specific parts of the model (specifically, the `q_proj`, `k_proj`, `v_proj`, and `out_proj` of the attention mechanism). 
During training, **only these tiny adapters learn**. Out of 769 million parameters, we only train **~12.58 million parameters (1.62%)**.

### 3. Data Collator and the `-100` Ignore Index
GPU processing requires batches of data to be exactly the same length. Since audio clips and text sentences vary in length, we use a `WhisperDataCollator`. 
- It finds the longest audio/text in a batch and adds "empty space" (padding) to the shorter ones to make them equal.
- **The -100 Trick:** If we pad the text with empty tokens, the AI might try to "learn" those empty tokens. In PyTorch, replacing a token with `-100` tells the Cross-Entropy Loss function to completely ignore that specific spot. This ensures the AI only learns real words, not the empty space.

### 4. Text Normalization and WER
The primary evaluation metric is **Word Error Rate (WER)**. However, our dataset (SpeechOcean762) is formatted in ALL CAPS without punctuation (e.g., `WE CALL IT BEAR`).
If the untrained Whisper predicts `We call it bear.`, standard WER counts this as an error because the capitalization and full stop don't match exactly.
We implemented **Text Normalization** (`normalize_text`) to strip punctuation, collapse spaces, and convert everything to lowercase before calculating WER. This guarantees we measure true phonetic accuracy, preventing "fake" formatting errors.

---

## 📊 Dataset & Preprocessing
- **Dataset:** `mispeech/speechocean762` (Non-native English speakers).
- **Subsampling:** To accommodate time constraints, the dataset is subsampled to 180 training examples and 40 evaluation examples.
- **Resampling:** Whisper natively expects audio at a specific frequency. All audio arrays are cast and resampled to exactly **16 kHz**.

## 📈 Evaluation & Benchmarking
- The pipeline measures the **Zero-shot WER** (base model without adapters) and the **Fine-tuned WER** (with adapters enabled) to calculate both the absolute and relative improvement gained from the training.
- **Benchmarking Script:** A built-in test validates the efficiency of the 4-bit QLoRA approach:
  - **Peak GPU Memory (4-bit):** ~2.14 GB
  - **Peak GPU Memory (fp16 full):** ~4.86 GB
  - This proves a massive >50% memory saving, making training highly accessible.

---

## 💻 Interactive Web Interface
Along with the Jupyter notebook (`Untitled8 (2).ipynb`) containing the training code, a premium, glassmorphism-styled web interface is included in this repository.

### Features of the Web UI:
- **Architecture Flowchart**: Visual representation of the QLoRA pipeline.
- **Training Dashboard**: Interactive charts visualizing Loss, WER, and Trainable Parameters.
- **Memory & Speed Analysis**: Graphical comparison of 4-bit vs fp16 memory footprints.
- **Live STT Demo**: Test the fine-tuned model directly in the browser. You can play the included `sample.wav` ("We call it bear") or upload your own audio files to view the simulated Whisper inference.

## 🚀 How to Run the Web Interface
Simply open `index.html` in any modern web browser. No local server is required. 
```bash
# On Windows
start index.html
```

## 👨‍💻 Author
**Saad** - *AI Summer Intern 2026*
