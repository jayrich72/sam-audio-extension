# HuggingFace Token Setup - Quick Guide

## Your Configuration: .env File Method

This is the **simplest and most reliable** method for your use case.

---

## Step 1: Get Your Token

1. Go to: https://huggingface.co/settings/tokens
2. Click **"New token"**
3. Settings:
   - **Name:** `SAM Audio`
   - **Type:** **Read** (not Write!)
4. Click **"Generate token"**
5. **Copy the token** (starts with `hf_`)

---

## Step 2: Installation Will Handle It

When you run `./install_server.sh`, it will:

```
========================================
Hugging Face Authentication Setup
========================================

SAM Audio downloads model weights from Hugging Face.
You need a read-only access token from:
https://huggingface.co/settings/tokens

Do you have your HuggingFace token ready? (y/n): y
Paste your HuggingFace token: [paste here]

✓ Token saved to .env file
```

---

## Step 3: Verify Token is Saved

```bash
cd sam-audio-server
cat .env
```

Should show:
```
# SAM Audio Server - Hugging Face Authentication
# Your read-only personal access token from https://huggingface.co/settings/tokens

HF_TOKEN=hf_YourActualTokenHere
```

---

## Step 4: Always Use start_server.sh

**DO NOT use:** `python server.py` ❌
**ALWAYS use:** `./start_server.sh` ✅

```bash
cd sam-audio-server
./start_server.sh
```

The start script:
- Loads your token from `.env`
- Exports it to environment
- Starts the server
- Server automatically authenticates with HuggingFace

---

## If You Need to Change Your Token

```bash
cd sam-audio-server
nano .env
```

Update the line:
```
HF_TOKEN=hf_your_new_token_here
```

Save (Ctrl+O, Enter) and Exit (Ctrl+X)

Restart the server:
```bash
./start_server.sh
```

---

## Troubleshooting

### "Access Restricted" Error

**Check token is in .env:**
```bash
cat sam-audio-server/.env
```

**Verify token is valid:**
- Go to https://huggingface.co/settings/tokens
- Check token is still active
- Create new one if expired

**Make sure using start_server.sh:**
```bash
cd sam-audio-server
./start_server.sh  # NOT python server.py
```

### "Token not found" Even Though It's in .env

**Make sure start_server.sh is executable:**
```bash
chmod +x sam-audio-server/start_server.sh
```

**Check .env file format:**
```bash
# Correct:
HF_TOKEN=hf_abc123xyz

# Wrong (no spaces):
HF_TOKEN = hf_abc123xyz
```

---

## Security Notes

✅ **Safe:**
- Token is "Read" only
- Stored locally in .env
- .env is in .gitignore (won't be committed to git)
- Only used for downloading models

❌ **Don't:**
- Share your token publicly
- Commit .env to git repositories
- Use "Write" access tokens

---

## That's It!

Your setup:
1. ✅ Token in `sam-audio-server/.env`
2. ✅ Start server with `./start_server.sh`
3. ✅ Token loads automatically
4. ✅ Ready to use!
