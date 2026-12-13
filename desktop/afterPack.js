const path = require('path');

module.exports = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;

  const { rcedit } = await import('rcedit');
  const exeName = `${context.packager.appInfo.productFilename}.exe`;
  const exePath = path.join(context.appOutDir, exeName);
  const iconPath = path.join(__dirname, 'build', 'icon.ico');

  await rcedit(exePath, {
    icon: iconPath,
    'version-string': {
      CompanyName: 'Suraj Arya',
      FileDescription: 'Lakshyam Typing',
      ProductName: 'Lakshyam Typing',
      InternalName: 'Lakshyam Typing',
      OriginalFilename: exeName,
    },
    'file-version': context.packager.appInfo.version,
    'product-version': context.packager.appInfo.version,
  });
};
