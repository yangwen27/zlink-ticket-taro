import config from '@/settings'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import yirenling from '@images/yirenling.png'
import { Image, Swiper, SwiperItem, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { fileUrl, lafUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'
import './index.scss'

export default class LostAndFound extends Component {
  constructor(args) {
    super(args)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      Count: 0,
      list: [],
    }
  }
  componentDidMount() {
    this.loadPage()
    Taro.setNavigationBarTitle({ title: '失物招领' })
  }
  loadPage() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit
    }
   Taro.showLoading({ title: '...' })
    request(lafUrl, req).then((rsp) => {
     Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: this.state.list.concat(rsp.Data),
          Page: rsp.Page,
          PageCount: rsp.PageCount,
          Count: rsp.Count
        })
      } else {
        Taro.showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  onPullDownRefresh() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        Count: 0,
        list: [],
        PageCount: 1
      },
      this.loadPage
    )
  }
  onReachBottom() {
    this.loadPage()
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  config = {
    enablePullDownRefresh: true,
    backgroundTextStyle: 'dark'
  }
  onShareAppMessage() {
    return {
      title: config.AppName + '失物招领'
    }
  }
  onShareTimeline() {
    return {
      title: config.AppName + '失物招领'
    }
  }
  previewImg = (val, e) => {
    console.log('val,e :>> ', val, e)
    if (val.length > 0) {
      let urls = val.map((x) => fileUrl + x)
      Taro.previewImage({
        current: urls[0],
        urls: urls
      })
    }
  }
  render() {
    let { list, show2Top,Count } = this.state
    console.log('Count :>> ', Count);
    return (
      <View className='index-LostAndFound'>
        <CustomBar title='失物招领' />
        <View className='bg-white cu-bar padding'>{config.lafText}</View>
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card article  '>
            {list.map((v, index) => (
              <View
                key={v.ID}
                style={{
                  position: 'relative',
                  animationDelay: `${(index || 1) * 0.1}s`
                }}
                className='bg-white animation-slide-bottom margin radius solid shadow flex '>
                {v.IsTake && <Image className='yirenling' src={yirenling} />}
                <Swiper
                  className='sw-img'
                  autoplay
                  onClick={this.previewImg.bind(this, v.ImageIds)}
                  interval={((v.ID % 3) + 1) * 1000}>
                  {v.ImageIds.map((p) => (
                    <SwiperItem key={p}>
                      <Image
                        mode='aspectFill'
                        style={{ width: '100%', height: '100%' }}
                        src={fileUrl + p}
                      />
                    </SwiperItem>
                  ))}
                </Swiper>
                <View className='padding-sm'>
                  <View style={{ flex: 1 }} className='flex flex-direction' hoverClass='none'>
                    <View>{v.Name}</View>
                    <View className='text-cut text-sm text-grey '>{v.Desc}</View>
                    <View>
                      时间:
                      <Text>{v.CreateTime}</Text>
                    </View>
                    <View>{v.Intro}</View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        {show2Top && <GoTop />}
        <PageFooter />
      </View>
    )
  }
}
