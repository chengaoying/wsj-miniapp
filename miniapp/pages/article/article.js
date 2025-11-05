const { api } = require('../../utils/request');

Page({
  data: {
    html: '',
    title: ''
  },
  onLoad(options) {
    const url = decodeURIComponent(options.url || '');
    if (!url) return;
    this.fetchArticle(url);
  },
  async fetchArticle(url) {
    try {
      const resp = await api('/article', { url });
      const data = resp.data || {};
      // 小程序 rich-text 支持一部分 html，或你可直接使用 web-view（需在微信后台白名单）
      this.setData({ html: data.html || '', title: data.title || '' });
      wx.setNavigationBarTitle({ title: data.title || '文章' });
    } catch (err) {
      wx.showToast({ title: '无法获取文章', icon: 'none' });
      console.error(err);
    }
  }
});