# Hugging Face Authentication Guide

## Do I Need This?

**Try without authentication first!** You only need Hugging Face authentication if you see an error like:
```
Error: Access to model facebook/sam-audio-base is restricted
```

If the server starts and downloads the model successfully, you can skip this entirely.

---

## Three Authentication Methods

### Method 1: One-Time Setup (Recommended) ⭐

This is the easiest method - authenticate once, use forever.

**Steps:**
```bash
# Run the setup script
./setup_huggingface.sh

# Follow the prompts:
# 1. Get token from https://huggingface.co/settings/tokens
# 2. Paste token when prompted
# 3. Done! Token is saved to ~/.cache/huggingface/token
```

**Pros:**
- ✅ One-time setup
- ✅ Works automatically for all projects
- ✅ Most secure (token stored locally, not in code)

**Start server normally:**
```bash
cd sam-audio-server
python3 server.py
```

---

### Method 2: Environment Variable

Use a `.env` file to store your token.

**Steps:**
```bash
cd sam-audio-server

# Copy the example file
cp .env.example .env

# Edit .env and add your token
nano .env
```

**In .env file:**
```bash
HF_TOKEN=hf_your_actual_token_here
```

**Get your token:**
1. Go to https://huggingface.co/settings/tokens
2. Click "New token"
3. Name it "SAM Audio"
4. Select "Read" access
5. Copy the token (starts with `hf_`)

**Start server with environment variables:**
```bash
# Use the startup script (loads .env automatically)
./start_server.sh

# OR manually export and run
export HF_TOKEN=hf_your_token_here
python3 server.py
```

**Pros:**
- ✅ Easy to change tokens
- ✅ Can be different per project
- ⚠️ Must remember to use start_server.sh

---

### Method 3: Manual CLI Login

Authenticate directly via command line.

**Steps:**
```bash
# Install huggingface_hub if not already installed
pip3 install huggingface_hub

# Login
huggingface-cli login

# Paste your token when prompted
```

**Pros:**
- ✅ Standard HuggingFace method
- ✅ Works system-wide

**Start server normally:**
```bash
cd sam-audio-server
python3 server.py
```

---

## Which Method Should I Use?

**Recommendation:**

1. **First time**: Use **Method 1** (setup_huggingface.sh)
2. **Need per-project tokens**: Use **Method 2** (.env file)
3. **Already familiar with HF CLI**: Use **Method 3** (manual)

---

## Verification

After authentication, verify it works:

```bash
cd sam-audio-server
python3 server.py
```

**Success looks like:**
```
Loading SAM Audio model...
✓ Using cached HuggingFace credentials
Downloading model from Hugging Face...
Model loaded successfully in 45.2 seconds
```

**Failure looks like:**
```
Error: Access to model facebook/sam-audio-base is restricted.
You must accept the license and authenticate.
```

If you see the failure message, try one of the authentication methods above.

---

## Troubleshooting

### "Token is invalid"
- Token may have expired
- Create a new token at https://huggingface.co/settings/tokens
- Make sure it has "Read" permissions

### "Cannot import huggingface_hub"
```bash
pip3 install huggingface_hub
```

### "Token not found" even after login
- Check token file exists: `ls ~/.cache/huggingface/token`
- Re-run authentication
- Try Method 2 (.env file) instead

### Token stored but still getting access error
- You may need to accept the model license on Hugging Face
- Go to https://huggingface.co/facebook/sam-audio-base
- Click "Agree and access repository"

---

## Security Notes

**DO NOT:**
- ❌ Commit `.env` file to git (it's in `.gitignore`)
- ❌ Share your token publicly
- ❌ Hardcode token in Python files

**DO:**
- ✅ Use Method 1 (cached credentials) when possible
- ✅ Keep tokens private
- ✅ Revoke old tokens if compromised

---

## Quick Reference

| Method | Command | Token Location |
|--------|---------|----------------|
| Method 1 | `./setup_huggingface.sh` | `~/.cache/huggingface/token` |
| Method 2 | `./start_server.sh` | `.env` file |
| Method 3 | `huggingface-cli login` | `~/.cache/huggingface/token` |

**To check if authenticated:**
```bash
ls ~/.cache/huggingface/token  # Should exist
```

**To remove authentication:**
```bash
huggingface-cli logout
```

---

## Still Need Help?

If authentication continues to fail:
1. Check server logs for specific error messages
2. Verify token has correct permissions
3. Try accessing the model via browser first
4. Check if model actually requires authentication
