# User Documentation - LiveSitter

Welcome to LiveSitter, a professional livestream player with custom overlay capabilities. This guide will help you get started and make the most of the application.

## Getting Started

### Accessing the Application

Once the application is running (see README.md for setup), you can access it at:
- **Web Interface**: http://localhost:3000

The application will open to a beautiful landing page where you can start watching streams immediately.

### Landing Page

The landing page is designed for visitors to quickly start watching livestreams:

1. **Demo Stream**: A demo RTSP stream is pre-loaded for testing
2. **Custom Stream**: Enter your own RTSP URL or stream ID
3. **Quick Start**: Click "Start Watching" to begin

![Landing Page Features](https://via.placeholder.com/600x400/4F46E5/FFFFFF?text=Landing+Page)

## How to Input RTSP URLs

### Supported Formats

LiveSitter supports multiple stream input formats:

#### 1. RTSP URLs
```
rtsp://example.com:554/live/stream
rtsp://username:password@server.com/stream
rtsp://192.168.1.100/axis-media/media.amp
```

#### 2. HLS URLs
```
http://example.com/playlist.m3u8
https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8
```

#### 3. Stream IDs
```
cam1
cam2
demo-stream
```

### Test Streams

#### Public Test Streams

**Big Buck Bunny (RTSP)**:
```
rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov
```

**Sintel Movie (HLS)**:
```
https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8
```

#### Using RTSP.me

RTSP.me allows you to create temporary RTSP streams from video files:

1. Visit https://rtsp.me
2. Upload your video file (MP4, MOV, etc.)
3. Get the generated RTSP URL
4. Paste it into LiveSitter

Example RTSP.me URL:
```
rtsp://rtsp.stream/pattern
rtsp://rtsp.stream/movie
```

### Creating Your Own Test Stream

#### Using OBS Studio

1. Download and install OBS Studio
2. Configure streaming settings:
   - **Service**: Custom
   - **Server**: `rtmp://your-server/live`
   - **Stream Key**: `your-stream-key`
3. Start streaming
4. Use the generated RTSP URL in LiveSitter

#### Using FFmpeg

Stream a local video file via RTSP:

```bash
ffmpeg -re -i video.mp4 -c copy -f rtsp rtsp://localhost:8554/stream
```

## Managing Overlays

### Creating Overlays

#### Text Overlays

1. **Select Type**: Choose "📝 Text Overlay" from the dropdown
2. **Enter Content**: Type your text (e.g., "LIVE", "Breaking News", "Company Name")
3. **Add Overlay**: Click the "Add Overlay" button

**Best Practices for Text**:
- Keep text concise and readable
- Use contrasting colors for visibility
- Consider your audience and brand guidelines

#### Logo Overlays

1. **Select Type**: Choose "🖼️ Logo URL" from the dropdown
2. **Enter URL**: Provide a direct link to your image
3. **Add Overlay**: Click the "Add Overlay" button

**Supported Image Formats**:
- PNG (recommended for logos with transparency)
- JPG/JPEG
- GIF
- SVG
- WebP

**Image Requirements**:
- Direct URL (not a webpage)
- Publicly accessible
- Reasonable file size (< 5MB recommended)
- Clear resolution for overlay size

**Example Logo URLs**:
```
https://logo.clearbit.com/github.com
https://via.placeholder.com/200x100/FF0000/FFFFFF?text=LOGO
https://your-domain.com/logo.png
```

### Positioning and Resizing

#### Moving Overlays

1. **Hover**: Move your cursor over any overlay
2. **Drag Handle**: A blue overlay will appear when hovering
3. **Click and Drag**: Hold and drag to reposition
4. **Boundaries**: Overlays are automatically kept within video bounds

#### Resizing Overlays

1. **Select Overlay**: Hover over the overlay you want to resize
2. **Resize Handle**: Look for the blue square in the bottom-right corner
3. **Drag Corner**: Click and drag the handle to resize
4. **Constraints**: 
   - Minimum size: 30×20 pixels
   - Maximum size: Limited by video boundaries

#### Tips for Positioning

- **Lower Third**: Position text overlays in the bottom third for news-style graphics
- **Top Right**: Perfect spot for logos and branding
- **Center**: Use for important announcements or watermarks
- **Corner Placement**: Keep essential information visible but not intrusive

### Editing Overlays

#### Content Editing

1. **Edit Button**: Click the "Edit" button on any overlay in the control panel
2. **Modify Content**: Change the text or image URL
3. **Change Type**: Switch between text and logo types
4. **Save Changes**: Click "Save" to apply changes
5. **Cancel**: Click "Cancel" to discard changes

#### Type Conversion

- **Text to Logo**: Automatically adjusts size to square format
- **Logo to Text**: Adjusts to rectangular text-friendly dimensions

### Deleting Overlays

1. **Delete Button**: Click the "Del" button on any overlay
2. **Confirmation**: Confirm deletion when prompted
3. **Immediate Removal**: Overlay disappears from both video and control panel

**Note**: Deletion is permanent and cannot be undone.

## Video Controls

### Basic Playback

#### Play/Pause
- **Click Play**: Start video playback
- **Click Pause**: Pause current playback  
- **Keyboard**: Spacebar to toggle play/pause (when video is focused)

#### Volume Control
- **Volume Button**: Click to mute/unmute
- **Volume Slider**: Drag to adjust volume (0-100%)
- **Keyboard**: Arrow keys to adjust volume (when focused)

#### Timeline (Non-Live Streams)
- **Seek Bar**: Click to jump to specific time
- **Time Display**: Shows current time and total duration
- **Auto-Resume**: Returns to last watched position on reload

### Live Stream Features

#### Live Indicator
- **Red Dot**: Animated red dot shows when stream is live
- **"LIVE" Badge**: Clear indication of live content
- **No Timeline**: Live streams don't show seek controls

#### Stream Status
- **Loading**: Spinner shows during stream startup
- **Error States**: Clear error messages for failed streams
- **Retry Options**: Easy retry buttons for failed streams

### Advanced Controls

#### Restart (Non-Live)
- **Restart Button**: Returns to beginning of video
- **Keyboard**: R key to restart (when focused)

#### Fullscreen
- **Browser Controls**: Use browser fullscreen (F11 key)
- **Picture-in-Picture**: Browser PiP support where available

## Troubleshooting

### Common Issues

#### "Stream Not Found"
**Possible Causes**:
- Incorrect stream URL
- Stream server is offline
- Network connectivity issues

**Solutions**:
1. Verify the RTSP URL is correct
2. Test the URL in VLC media player
3. Check your internet connection
4. Try a different test stream

#### "Failed to Load Stream"
**Possible Causes**:
- Server overload
- Incompatible stream format
- Firewall blocking RTSP

**Solutions**:
1. Wait a moment and retry
2. Use HLS format instead of RTSP
3. Check firewall settings
4. Contact your stream provider

#### Overlays Not Showing
**Possible Causes**:
- Invalid image URL
- Image blocked by CORS policy
- Server connectivity issues

**Solutions**:
1. Verify image URL in browser
2. Use a different image host
3. Check browser console for errors
4. Try text overlays instead

#### Video Quality Issues
**Possible Causes**:
- Poor network connection
- Low-quality source stream
- Browser performance

**Solutions**:
1. Check internet speed
2. Close other applications
3. Try a different browser
4. Use a lower-quality stream

### Error Messages

#### "FFmpeg is not available"
This indicates RTSP-to-HLS conversion isn't working. Use HLS URLs directly as a workaround.

#### "Invalid stream ID format"
Stream IDs must contain only letters, numbers, hyphens, and underscores.

#### "Failed to create overlay"
Check that your content isn't empty and image URLs are accessible.

## Best Practices

### Stream Selection

#### For Reliability
- Use HLS (.m3u8) streams when possible
- Test streams in VLC before using in LiveSitter
- Have backup streams ready
- Monitor stream uptime

#### For Quality
- Choose appropriate bitrate for your audience
- Ensure consistent frame rate
- Use progressive encoding
- Test on different devices

### Overlay Design

#### Readability
- Use high contrast colors
- Choose appropriate font sizes
- Avoid cluttered layouts
- Consider mobile viewers

#### Branding
- Maintain consistent brand colors
- Use high-quality logo images
- Position branding strategically
- Don't overwhelm the content

#### Performance
- Optimize image file sizes
- Use efficient image formats (WebP, PNG)
- Limit number of overlays
- Test on slower devices

### Workflow Optimization

#### Setup Process
1. Test your stream source first
2. Plan overlay placement before adding
3. Create reusable overlay templates
4. Document working configurations

#### Live Production
1. Have backup streams ready
2. Test all overlays before going live
3. Monitor for technical issues
4. Keep overlay changes minimal during broadcast

## Advanced Features

### Persistent Sessions

#### Auto-Save
- Stream URLs are automatically remembered
- Video timeline position is saved
- Settings persist between sessions

#### Manual Management
- Clear saved data from browser settings
- Use incognito mode for temporary sessions
- Export/import configurations (planned feature)

### Integration Options

#### API Access
LiveSitter provides REST APIs for programmatic control:
- Overlay management via HTTP requests
- Stream control and monitoring
- Real-time updates via WebSocket (planned)

#### Custom Development
The application is designed for extension:
- Plugin architecture (planned)
- Custom overlay types
- Advanced stream processing
- White-label deployment

## Support

### Getting Help

#### Documentation
- **README.md**: Setup and deployment guide
- **API_DOCUMENTATION.md**: Complete API reference
- **This Guide**: User instructions and troubleshooting

#### Community Support
- GitHub Issues: Bug reports and feature requests
- Discussion Forums: Community help and tips
- Wiki: Community-contributed guides

#### Professional Support
For commercial deployments, professional support options are available including:
- Custom development
- Deployment assistance  
- Training and onboarding
- 24/7 technical support

### Contributing

We welcome contributions from the community:
- **Bug Reports**: Help us identify and fix issues
- **Feature Requests**: Suggest new functionality
- **Documentation**: Improve guides and tutorials
- **Code Contributions**: Submit pull requests

Visit our GitHub repository to get started with contributing.

---

**Happy Streaming with LiveSitter!** 🎥✨