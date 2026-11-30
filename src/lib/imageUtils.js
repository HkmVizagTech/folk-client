export const getSafeProfileImage = (url, name) => {
  if (!url) {
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'D')}&backgroundColor=d3d9ea&textColor=24408e`;
  }
  return url;
};
