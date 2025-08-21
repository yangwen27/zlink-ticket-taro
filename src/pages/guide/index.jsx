import CustomBar from '@components/CustomBar'
import PageFooter from '@components/pageFooter'
import { View, Image, Navigator } from '@tarojs/components'
import React, { Component } from 'react'
import Taro, {  } from '@tarojs/taro'
import { request } from '@utils/request'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import { guideListUrl as listUrl, fileUrl } from '@utils/apis'
import config from '@/settings'
import { AtRate } from 'taro-ui'

import './index.scss'

export default class GuideIndex extends Component {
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
    Taro.setNavigationBarTitle({ title: '语音导览' })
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
    request(listUrl, req).then((rsp) => {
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
    let {  list, show2Top, Count } = this.state
    console.log('Count :>> ', Count);
    return (
      <View className='index-GuideIndex'>
        <CustomBar title='语音导览' />
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card case'>
            {list.map((v, index) => (
              <Navigator
                hoverClass='none'
                url={`/pages/guide/info?id=${v.ID}`}
                key={v.ID}
                style={{
                  position: 'relative',
                  animationDelay: `${(index || 1) * 0.1}s`
                }}
                className=' animation-slide-bottom   cu-item '>
                <View className='image'>
                  <Image src={fileUrl + v.PictureId} mode='widthFix' />
                </View>
                {/* <View className='cu-bar bg-shadeBottom'>
                  <Text className='text-cut'></Text>
                </View> */}
                <View className='padding-lr flex'>
                  <View className=' padding-tb flex-sub'>
                    <View className='text-bold  text-left padding-bottom'> {v.Title}</View>
                    <AtRate value={v.Rate} />
                  </View>
                  {/* <View className='action'>
                    <View className='cuIcon-location'></View>
                  </View> */}
                </View>
              </Navigator>
            ))}
          </View>
        )}
        {show2Top && <GoTop />}
        <PageFooter />
      </View>
    )
  }
}
