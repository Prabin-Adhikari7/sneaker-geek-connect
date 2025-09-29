export const notFound = (req, res, next) => {
  // Check if the request is for a static file
  if (req.originalUrl.includes('/default-avatar.png') || req.originalUrl.includes('/dist/output.css')) {
    res.status(404).json({
      success: false,
      error: `File not found - ${req.originalUrl}`
    });
  } else {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
  }
};