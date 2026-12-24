const base = require('./app.json').expo;

module.exports = () => {
  const projectId = process.env.EXPO_PROJECT_ID;
  return {
    ...base,
    updates: {
      ...base.updates,
      ...(projectId ? { url: `https://u.expo.dev/${projectId}` } : {}),
    },
    extra: {
      ...base.extra,
      eas: {
        ...base.extra?.eas,
        ...(projectId ? { projectId } : {}),
      },
    },
  };
};
