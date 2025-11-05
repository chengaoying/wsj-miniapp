const { api } = require('../../utils/request');

Page({
  data: {
    list: [],
    page: 1,
    loading: false,
    finished: false
  },
  onLoad() {
    this.fetchNews();
  },
  async fetchNews() {
    if (this.data.loading || this.data.finished) return;
    this.setData({ loading: true });
    try {
      const resp = await api('/news', { page: this.data.page, pageSize: 20 });
      const items = resp.data || [];
      const newList = this.data.list.concat(items);
      this.setData({ list: newList, page: this.data.page + 1 });
      if (items.length < 20) this.setData({ finished: true });
    } catch (err) {
      wx.showToast({ title: '读取失败', icon: 'none' });
      console.error(err);
    } finally {
      this.setData({ loading: false });
      wx.stopPullDownRefresh();
    }
  },
  onPullDownRefresh() {
    this.setData({ list: [], page: 1, finished: false }, () => this.fetchNews());
  },
  onReachBottom() {
    this.fetchNews();
  },
  openArticle(e) {
    const url = e.currentTarget.dataset.link;
    wx.navigateTo({ url: '/pages/article/article?url=' + encodeURIComponent(url) });
  }
});