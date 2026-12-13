<template>
  <view class="page">
    <view class="banner">
      <text class="banner-title">非遗文化数字化展示</text>
      <text class="banner-sub">潍坊风筝 · 苏绣｜传统技艺的当代表达</text>
    </view>

    <scroll-view class="tabs" scroll-x :show-scrollbar="false">
      <view
        class="tab"
        :class="{ active: categoryId === null }"
        @tap="switchCategory(null)"
      >
        全部
      </view>
      <view
        v-for="c in categories"
        :key="c.id"
        class="tab"
        :class="{ active: categoryId === c.id }"
        @tap="switchCategory(c.id)"
      >
        {{ c.name }}
      </view>
    </scroll-view>

    <view class="list">
      <view
        v-for="item in list"
        :key="item.id"
        class="card"
        @tap="goDetail(item.id)"
      >
        <image class="cover" :src="resolveImg(item.firstImageUrl)" mode="aspectFill" />
        <view class="info">
          <text class="name">{{ item.name }}</text>
          <view class="row">
            <text class="tag">{{ item.region || '中国' }}</text>
          </view>
          <text class="brief">{{ item.brief_intro }}</text>
        </view>
      </view>

      <view v-if="!loading && !list.length" class="empty">
        <text>暂无非遗数据</text>
      </view>

      <view v-if="loading" class="load-tip">加载中…</view>
      <view v-else-if="list.length && finished" class="load-tip">没有更多了</view>
    </view>

    <view class="footer">本系统为课程作业演示，部分素材由 AIGC 生成</view>
  </view>
</template>

<script>
import { request, resolveImg } from '../../utils/request'

export default {
  data() {
    return {
      categories: [],
      categoryId: null,
      list: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      finished: false
    }
  },
  onLoad() {
    this.loadCategories()
    this.loadList(true)
  },
  onReachBottom() {
    this.loadMore()
  },
  onPullDownRefresh() {
    this.loadList(true).then(() => uni.stopPullDownRefresh())
  },
  methods: {
    resolveImg,

    async loadCategories() {
      try {
        this.categories = await request({ url: '/api/category/mobile' })
      } catch (e) {
        uni.showToast({ title: e.message, icon: 'none' })
      }
    },

    async loadList(reset) {
      if (this.loading) return
      if (reset) {
        this.page = 1
        this.finished = false
      }
      this.loading = true

      try {
        const data = await request({
          url: '/api/feiwu/mobile',
          data: { page: this.page, pageSize: this.pageSize, categoryId: this.categoryId }
        })
        this.total = data.total
        this.list = reset ? data.list : this.list.concat(data.list)
        this.finished = this.list.length >= data.total
        if (!this.finished) this.page += 1
      } catch (e) {
        uni.showToast({ title: e.message, icon: 'none' })
      } finally {
        this.loading = false
      }
    },

    loadMore() {
      if (this.finished || this.loading) return
      this.loadList(false)
    },

    switchCategory(id) {
      if (this.categoryId === id) return
      this.categoryId = id
      this.loadList(true)
    },

    goDetail(id) {
      uni.navigateTo({ url: `/pages/detail/detail?id=${id}` })
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding-bottom: 40rpx;
}

.banner {
  padding: 44rpx 32rpx 36rpx;
  background: linear-gradient(135deg, #1f3b57, #2c5f77 60%, #4a7c74);
  display: flex;
  flex-direction: column;
}

.banner-title {
  color: #ffffff;
  font-size: 40rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
}

.banner-sub {
  margin-top: 14rpx;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
}

.tabs {
  white-space: nowrap;
  padding: 24rpx 24rpx 8rpx;
}

.tab {
  display: inline-block;
  padding: 12rpx 28rpx;
  margin-right: 16rpx;
  border-radius: 32rpx;
  background: #ffffff;
  color: #606266;
  font-size: 26rpx;
  border: 1rpx solid #e4e7ed;
}

.tab.active {
  background: #1f3b57;
  color: #ffffff;
  border-color: #1f3b57;
}

.list {
  padding: 16rpx 24rpx 0;
}

.card {
  display: flex;
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 59, 87, 0.06);
}

.cover {
  width: 220rpx;
  height: 220rpx;
  flex-shrink: 0;
  background: #f0f2f5;
}

.info {
  flex: 1;
  padding: 20rpx 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.name {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f3b57;
}

.row {
  margin: 12rpx 0;
}

.tag {
  font-size: 22rpx;
  color: #4a7c74;
  background: #eef4f2;
  padding: 4rpx 14rpx;
  border-radius: 20rpx;
}

.brief {
  font-size: 24rpx;
  color: #909399;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.empty {
  padding: 120rpx 0;
  text-align: center;
  color: #c0c4cc;
  font-size: 26rpx;
}

.load-tip {
  text-align: center;
  color: #c0c4cc;
  font-size: 24rpx;
  padding: 20rpx 0;
}

.footer {
  margin-top: 24rpx;
  text-align: center;
  color: #b6bcc4;
  font-size: 20rpx;
}
</style>
