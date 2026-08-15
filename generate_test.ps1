Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SetOutputToWaveFile("C:\Users\saads\Desktop\AI ML internship\Text to Speech\test_upload_audio.wav")
$synth.Speak("Hello, this is a test audio file for the upload feature. The AI internship is going great.")
$synth.Dispose()
