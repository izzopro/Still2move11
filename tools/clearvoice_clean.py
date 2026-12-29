#!/usr/bin/env python3
"""Clean a voice recording with ClearVoice (free, runs locally).
usage: clearvoice_clean.py IN.m4a OUT.wav
setup: pip install --no-deps clearvoice; pip install torch torchaudio einops librosa pydub audioop-lts rotary_embedding_torch soundfile torchinfo yamlargparse joblib
       python_speech_features may need its 3 source files copied from GitHub next to the script. Run with HF_HUB_DISABLE_XET=1.
Afterwards compare levels with the original: soft singing must still be there."""
import subprocess, sys, tempfile, os
from clearvoice import ClearVoice
src, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.chdir(tempfile.mkdtemp())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '48000', '-af', 'volume=-3dB', 'in.wav'], check=True)
cv = ClearVoice(task='speech_enhancement', model_names=['MossFormer2_SE_48K'])
cv.write(cv(input_path='in.wav', online_write=False), output_path=out)
