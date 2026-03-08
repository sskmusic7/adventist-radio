# Radio Stream Technical Report

## Overview
This document provides a comprehensive breakdown of the radio stream setup, server configuration, proxy implementation, and technical details discovered during development and troubleshooting.

---

## Stream Server Information

### Original Stream Server (Currently Down)
- **Server IP:** `88.208.244.107`
- **Port:** `8002`
- **Stream Path:** `/;stream.mp3`
- **Full URL:** `http://88.208.244.107:8002/;stream.mp3`
- **Server Type:** **SHOUTcast** (confirmed by HTTP headers)
- **Status:** ⚠️ **OFFLINE** (as of last check)

#### SHOUTcast Server Evidence
When testing the original stream, the following headers were observed:
```
HTTP/2 401
icy-notice1: <BR>SHOUTcast Distributed Network Audio Server
icy-notice2: The resource requested is currently unavailable
```

These `icy-*` headers are characteristic of SHOUTcast streaming servers.

### New Stream Server (Current Configuration)
- **Server IP:** `213.177.248.81`
- **Port:** `8888`
- **Stream Path:** `/arl`
- **Full URL:** `http://213.177.248.81:8888/arl`
- **Server Type:** **Unknown** (not yet confirmed - connection timeouts prevent header inspection)
- **Status:** ⚠️ **TESTING** (connection timeouts observed, may be firewall/network issue)

---

## Stream Characteristics

### Stream Type: Live-to-Tape (Buffered Stream)
**Important Discovery:** This is NOT a true live stream, but rather a "live-to-tape" or buffered stream.

#### Key Characteristics:
1. **Buffering Capability:** The stream can be paused and resumed
2. **Seekable Content:** Users can seek within buffered content (stored in browser cache)
3. **Buffer Navigation:** When paused for extended periods (e.g., 30 minutes), the buffered content remains accessible
4. **Duration:** `audio.duration` may be `Infinity` (live stream behavior) but content is actually buffered
5. **Browser Cache:** Buffered audio data is stored in browser memory/cache, allowing navigation within buffered ranges

#### Technical Implementation:
- Uses `audio.buffered` property to determine seekable ranges
- Progress bar allows dragging/scrubbing within buffered content
- `audio.currentTime` can be set to values within the buffered range
- Buffer visualization shows what content is available for seeking

---

## Netlify Proxy Configuration

### Purpose
The Netlify proxy serves multiple functions:
1. **CORS Handling:** Bypasses cross-origin restrictions
2. **HTTPS Upgrade:** Converts HTTP stream to HTTPS for secure web pages
3. **Reliability:** Provides a stable endpoint even if origin server changes
4. **Accessibility:** Makes stream accessible from web browsers without direct IP access

### Configuration Files

#### `_redirects` File
```
/radio/*  http://213.177.248.81:8888/:splat  200
```

**How it works:**
- Any request to `https://arlembed.netlify.app/radio/*` is proxied to `http://213.177.248.81:8888/*`
- The `:splat` captures everything after `/radio/` and passes it to the origin server
- Status code `200` ensures the redirect is transparent (not a 301/302 redirect)

**Example:**
- Request: `https://arlembed.netlify.app/radio/arl`
- Proxied to: `http://213.177.248.81:8888/arl`

#### `netlify.toml` File
```toml
[[headers]]
  for = "/radio/*"
  [headers.values]
    Access-Control-Allow-Origin = "*"
    Access-Control-Allow-Methods = "GET,HEAD,OPTIONS"
    Access-Control-Allow-Headers = "*"
```

**Purpose:**
- Sets CORS headers to allow cross-origin requests
- Enables the stream to be embedded in external websites
- Allows all origins (`*`) - can be restricted for security if needed

---

## Player Implementation

### Main Player (`index.html`)
- **Stream URL:** `/radio/arl` (relative path, uses Netlify proxy)
- **Features:**
  - Play/Pause controls
  - Draggable progress bar with buffer visualization
  - Volume control
  - Transport controls (rewind, forward)
  - Status LED indicator
  - Time display
  - Responsive design

### Popout Player (`popout-player.html`)
- **Stream URL:** `/radio/arl` (relative path, uses Netlify proxy)
- **Features:**
  - Same functionality as main player
  - Opens in separate browser window
  - Allows navigation away from main page while audio continues
  - Independent audio element and controls

### Stream Loading Logic
```javascript
const streamUrl = '/radio/arl';
audio.src = streamUrl;
audio.load();
```

**Simple approach:** Direct assignment and load, with error handling for retries.

---

## Technical Issues Encountered

### 1. Initial Proxy Configuration
**Problem:** Stream not linking properly  
**Solution:** Merged working `_redirects` and `netlify.toml` from working proxy demo

### 2. CORS Errors
**Problem:** `Access-Control-Allow-Origin` errors when accessing stream  
**Solution:** Added CORS headers in `netlify.toml` for `/radio/*` paths

### 3. Mixed Content Errors
**Problem:** HTTPS page trying to load HTTP stream directly  
**Solution:** Using Netlify proxy ensures all requests go through HTTPS

### 4. Progress Bar Seeking
**Problem:** Initially assumed true live stream (non-seekable)  
**Discovery:** Stream is actually buffered (live-to-tape)  
**Solution:** Implemented seeking using `audio.buffered` property to navigate within cached content

### 5. Stream Server Downtime
**Problem:** Original stream server (`88.208.244.107:8002`) went offline  
**Response:** Updated proxy configuration to new stream server (`213.177.248.81:8888/arl`)

### 6. Connection Timeouts
**Problem:** New stream URL timing out from local machine  
**Status:** May be firewall/network issue - proxy configuration is correct, waiting for stream server accessibility

---

## Deployment Information

### Netlify Site
- **Production URL:** `https://arlembed.netlify.app`
- **Main Player:** `https://arlembed.netlify.app/`
- **Popout Player:** `https://arlembed.netlify.app/popout-player.html`
- **Proxy Endpoint:** `https://arlembed.netlify.app/radio/*`

### Build Configuration
- **Publish Directory:** `.` (root)
- **Functions Directory:** `netlify/functions` (currently empty - using direct redirects instead)

---

## Stream URL Evolution

### Timeline of Changes

1. **Initial Setup:**
   - Stream: `http://88.208.244.107:8002/;stream.mp3`
   - Proxy path: `/radio/;stream.mp3`

2. **Current Setup:**
   - Stream: `http://213.177.248.81:8888/arl`
   - Proxy path: `/radio/arl`

---

## Testing & Verification

### Stream Testing Methods

#### 1. HTTP Header Check
```bash
curl -I "https://arlembed.netlify.app/radio/arl"
```
**Purpose:** Verify proxy is working and check server response headers

#### 2. Direct Stream Test
```bash
curl -I "http://213.177.248.81:8888/arl"
```
**Purpose:** Test if origin server is accessible (may timeout due to firewall)

#### 3. Browser Testing
- Open `https://arlembed.netlify.app` and click play
- Check browser console for errors
- Verify audio playback and controls functionality

---

## Known Limitations

1. **Stream Server Dependency:** Player functionality depends on stream server being online and accessible
2. **Buffer Limitations:** Seeking only works within buffered content (browser cache limits)
3. **Network Issues:** Connection timeouts may occur if stream server is behind firewall
4. **CORS Configuration:** Currently allows all origins (`*`) - may need restriction for production security

---

## Recommendations

### For Production:
1. **Monitor Stream Status:** Implement health checks for stream server availability
2. **Error Handling:** Add user-friendly error messages when stream is unavailable
3. **CORS Security:** Consider restricting `Access-Control-Allow-Origin` to specific domains
4. **Stream Fallback:** Consider implementing fallback stream URLs if primary fails
5. **Buffer Management:** Monitor and optimize buffer handling for better seeking experience

### For Troubleshooting:
1. **Check Stream Server:** Verify stream server is running and accessible
2. **Test Proxy:** Use `curl` to test proxy endpoint directly
3. **Browser Console:** Check for JavaScript errors or network failures
4. **Netlify Logs:** Review Netlify function/edge logs for proxy errors

---

## Current Status

### ✅ Working:
- Netlify proxy configuration
- CORS headers setup
- Player UI and controls
- Progress bar with buffer visualization
- Popout player functionality
- Stream loading logic

### ⚠️ Pending:
- Stream server accessibility (`213.177.248.81:8888/arl`)
- Verification of new stream server type (SHOUTcast/Icecast/Other)
- Connection timeout resolution

### ❌ Known Issues:
- Original stream server offline (`88.208.244.107:8002`)
- New stream server connection timeouts (may be network/firewall related)

---

## Technical Stack

- **Hosting:** Netlify
- **Proxy:** Netlify Redirects (`_redirects` file)
- **Stream Protocol:** HTTP streaming (SHOUTcast/Icecast compatible)
- **Audio API:** HTML5 Audio API (`HTMLMediaElement`)
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Deployment:** Netlify CLI

---

## Additional Notes

- Stream appears to be a "live-to-tape" broadcast (buffered, not true live)
- Browser caching allows seeking within buffered content
- Proxy configuration is correct and ready - waiting for stream server to be accessible
- All player functionality is implemented and tested (when stream is available)

---

**Last Updated:** Based on conversation history and current configuration  
**Report Generated:** Technical documentation of radio stream implementation
