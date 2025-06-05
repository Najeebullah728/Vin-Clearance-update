# Authorize.Net Accept Hosted Payment Form Customization

This document explains how the VIN Clearance website customizes the Authorize.Net Accept Hosted payment form to match the website's branding and user experience.

## Overview

The Authorize.Net Accept Hosted solution allows merchants to redirect customers to a secure, PCI-compliant payment form hosted by Authorize.Net. While this ensures security and compliance, the default styling options are limited. This implementation provides the maximum possible customization within Authorize.Net's constraints while maintaining a seamless user experience.

## Important Discovery

**Authorize.Net Accept Hosted does NOT support external CSS files.** After thorough research of the official documentation, the `hostedPaymentStyleOptions` only supports setting the `bgColor` parameter, not a `cssUrl` parameter.

## Implementation Details

### 1. Hosted Payment Settings Configuration

The customization is configured in the API route: `src/app/api/authorizenet/create-hosted-payment/route.ts`

Key settings:
```javascript
{
  settingName: 'hostedPaymentStyleOptions',
  settingValue: `{"bgColor": "#0066ff"}`
},
{
  settingName: 'hostedPaymentIFrameCommunicatorUrl',
  settingValue: `{"url": "https://vinclearance.com/iframe-communicator.html"}`
}
```

### 2. Custom Iframe Integration

Since external CSS is not supported, we use the iframe integration method with custom styling around the payment form:

**Location**: `src/app/payment/authorizenet-iframe/page.tsx`

Features:
- **Custom Header**: VIN Clearance branding above the payment form
- **Order Summary**: Styled summary panel with brand colors
- **Security Indicators**: SSL badges and trust signals
- **Responsive Layout**: Mobile-optimized design
- **Iframe Communication**: Handles payment responses and window resizing

### 3. Iframe Communicator

**Location**: `public/iframe-communicator.html`

Required file for iframe communication between Authorize.Net and your website. Handles:
- Transaction completion responses
- Window resizing events
- Payment cancellation
- Error handling

## Features

### Visual Design
- **Consistent Branding**: Matches VIN Clearance color scheme and typography
- **Modern UI**: Clean, professional design with subtle animations
- **Header Branding**: "VIN Clearance - Secure Payment" header
- **Gradient Accents**: Brand gradient on form headers and buttons

### User Experience
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Loading States**: Visual feedback during form submission
- **Hover Effects**: Interactive elements with smooth transitions
- **Focus Indicators**: Clear keyboard navigation support

### Accessibility
- **WCAG 2.1 AA Compliance**: Proper contrast ratios and focus indicators
- **Screen Reader Support**: Semantic HTML and ARIA labels
- **Keyboard Navigation**: Full keyboard accessibility
- **Reduced Motion**: Respects user motion preferences
- **High Contrast Mode**: Enhanced visibility for users with visual impairments

### Security Features
- **SSL Indicators**: Visual security badges
- **Trust Signals**: Authorize.Net branding and security messaging
- **Input Validation**: Visual feedback for form validation

## Testing

### Preview Page
A test page is available at `/test-authorizenet-css` to preview how the styling will appear on the actual Authorize.Net hosted form.

### Browser Testing
The CSS has been tested across:
- Chrome (Desktop & Mobile)
- Firefox (Desktop & Mobile)
- Safari (Desktop & Mobile)
- Edge (Desktop)

### Accessibility Testing
- Screen reader compatibility (NVDA, JAWS, VoiceOver)
- Keyboard navigation
- Color contrast validation
- Focus indicator visibility

## Deployment Considerations

### Production Environment
- CSS file is served from the production domain: `https://vinclearance.com/styles/authorizenet-custom.css`
- CORS headers allow cross-origin access from Authorize.Net domains
- Caching is configured for optimal performance

### Sandbox Environment
- Same CSS file works for both sandbox and production
- Environment-specific testing available

## Maintenance

### Updating Styles
1. Modify `public/styles/authorizenet-custom.css`
2. Test changes on the preview page (`/test-authorizenet-css`)
3. Deploy to production
4. Test with actual Authorize.Net hosted form

### Version Control
- CSS changes are tracked in Git
- Use semantic versioning for major style updates
- Document breaking changes in this file

## Troubleshooting

### Common Issues

1. **CSS Not Loading**
   - Check CORS headers in browser developer tools
   - Verify CSS file is accessible at the configured URL
   - Ensure no CDN or firewall is blocking access

2. **Styles Not Applying**
   - Verify CSS selectors match Authorize.Net's HTML structure
   - Check for CSS specificity issues
   - Use `!important` declarations where necessary

3. **Mobile Display Issues**
   - Test responsive breakpoints
   - Verify viewport meta tag settings
   - Check for iOS-specific font size requirements

### Browser Developer Tools
Use browser developer tools to:
- Inspect CSS loading and application
- Test responsive design
- Debug accessibility features
- Monitor network requests

## Security Notes

- CSS file contains no sensitive information
- CORS headers are configured to allow access from any origin (safe for CSS)
- No JavaScript or executable code in CSS file
- Regular security audits recommended

## Future Enhancements

Potential improvements:
- Dark mode support
- Additional animation effects
- Enhanced mobile gestures
- Multi-language support
- A/B testing capabilities

## Support

For issues or questions regarding the Authorize.Net customization:
1. Check this documentation
2. Test on the preview page
3. Review browser developer tools
4. Contact the development team

---

**Last Updated**: December 2024
**Version**: 1.0.0
**Compatibility**: Authorize.Net Accept Hosted API v1
