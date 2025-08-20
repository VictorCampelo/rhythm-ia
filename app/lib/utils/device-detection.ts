export interface DeviceInfo {
  platform: 'mobile' | 'web';
  screenResolution: string;
  viewportSize: string;
  userAgent: string;
  deviceType: string;
}

export function getDeviceInfo(): DeviceInfo {
  const isMobileDevice =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  const isTouchDevice =
    'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth < 768;

  const platform: 'mobile' | 'web' =
    isMobileDevice || (isTouchDevice && isSmallScreen) ? 'mobile' : 'web';

  const screenResolution = `${screen.width}x${screen.height}`;
  const viewportSize = `${window.innerWidth}x${window.innerHeight}`;
  const userAgent = navigator.userAgent;

  let deviceType = 'Desktop';
  if (/iPhone/i.test(userAgent)) {
    deviceType = 'iPhone';
  } else if (/iPad/i.test(userAgent)) {
    deviceType = 'iPad';
  } else if (/Android/i.test(userAgent)) {
    if (/Mobile/i.test(userAgent)) {
      deviceType = 'Android Phone';
    } else {
      deviceType = 'Android Tablet';
    }
  } else if (isTouchDevice) {
    deviceType = 'Touch Device';
  } else if (isSmallScreen) {
    deviceType = 'Small Screen';
  }

  return {
    platform,
    screenResolution,
    viewportSize,
    userAgent,
    deviceType,
  };
}
