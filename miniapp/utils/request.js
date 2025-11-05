const BASE = 'http://localhost:3000'; // 本地开发使用，线上改为 https 域名并加入小程序安全域名

function api(path, data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE + path,
      method: 'GET',
      data,
      success(res) {
        if (res.data && res.data.ok) resolve(res.data);
        else reject(res.data || res.errMsg);
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

module.exports = { api };