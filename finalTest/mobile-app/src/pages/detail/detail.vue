<template>
  <view class="page">
    <block v-if="detail">
      <swiper
        v-if="detail.images.length"
        class="swiper"
        :indicator-dots="detail.images.length > 1"
        indicator-color="rgba(255,255,255,0.5)"
        indicator-active-color="#ffffff"
        circular
      >
        <swiper-item v-for="img in detail.images" :key="img.id">
          <image class="swiper-img" :src="resolveImg(img.image_url)" mode="aspectFill" />
        </swiper-item>
      </swiper>

      <view class="content">
        <text class="title">{{ detail.name }}</text>

        <view class="meta">
          <text class="tag">{{ detail.categoryName || '非遗' }}</text>
          <text class="tag">{{ detail.region || '中国' }}</text>
        </view>

        <view class="field" v-if="detail.inheritor">
          <text class="label">传承人</text>
          <text class="value">{{ detail.inheritor }}</text>
        </view>

        <view class="divider"></view>

        <text class="brief">{{ detail.brief_intro }}</text>

        <text class="body">{{ detail.content }}</text>

        <view class="foot-note">
          本页面内容用于课程作业非遗文化展示，部分素材由 AIGC 生成，仅作学习演示使用。
        </view>
      </view>
    </block>

    <view v-else-if="!loading" class="empty">未找到该非遗项目</view>
    <view v-else class="empty">加载中…</view>
  </view>
</template>

<script>
import { request, resolveImg } from '../../utils/request'

export default {
  data() {
    return {
      detail: null,
      loading: true
    }
  },
  onLoad(options) {
    this.loadDetail(options.id)
  },
  methods: {
    resolveImg,

    async loadDetail(id) {
      if (!id) {
        this.loading = false
        return
      }
      try {
        this.detail = await request({ url: `/api/feiwu/mobile/${id}` })
      } catch (e) {
        uni.showToast({ title: e.message, icon: 'none' })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding-bottom: 60rpx;
}

.swiper {
  width: 100%;
  height: 460rpx;
}

.swiper-img {
  width: 100%;
  height: 100%;
  background: #e9edf2;
}

.content {
  margin: -40rpx 24rpx 0;
  padding: 36rpx 32rpx 40rpx;
  background: #ffffff;
  border-radius: 20rpx;
  position: relative;
}

.title {
  font-size: 40rpx;
  font-weight: 600;
  color: #1f3b57;
  line-height: 1.4;
}

.meta {
  margin-top: 18rpx;
}

.tag {
  display: inline-block;
  font-size: 22rpx;
  color: #4a7c74;
  background: #eef4f2;
  padding: 6rpx 18rpx;
  border-radius: 22rpx;
  margin-right: 14rpx;
}

.field {
  margin-top: 20rpx;
  font-size: 26rpx;
}

.label {
  color: #909399;
  margin-right: 16rpx;
}

.value {
  color: #303133;
}

.divider {
  height: 1rpx;
  background: #ebeef5;
  margin: 28rpx 0;
}

.brief {
  display: block;
  font-size: 28rpx;
  color: #4a7c74;
  line-height: 1.7;
  padding: 20rpx 24rpx;
  background: #f6faf9;
  border-left: 6rpx solid #4a7c74;
  border-radius: 8rpx;
}

.body {
  display: block;
  margin-top: 28rpx;
  font-size: 28rpx;
  color: #303133;
  line-height: 1.9;
  text-align: justify;
}

.foot-note {
  margin-top: 48rpx;
  padding-top: 24rpx;
  border-top: 1rpx dashed #ebeef5;
  font-size: 20rpx;
  color: #b6bcc4;
  line-height: 1.7;
}

.empty {
  padding: 200rpx 0;
  text-align: center;
  color: #c0c4cc;
  font-size: 26rpx;
}
</style>
