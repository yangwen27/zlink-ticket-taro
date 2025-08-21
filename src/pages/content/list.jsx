import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Image, Navigator, Swiper, SwiperItem, Text, View } from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import React, { Component } from 'react'
import { contentListUrl, fileUrl } from '@utils/apis'
import { request } from '@utils/request'

export default class List extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      CatId: null,
      Title: '攻略',
      Count: 0,
      list: [],
      sliders: []
    }
  }
  componentDidMount() {
    let params = getCurrentInstance().router.params
    this.setState(
      { CatId: params.cid || null, Title: decodeURI(params.title) || '攻略' },
      this.getSlider
    )
    Taro.setNavigationBarTitle({title:decodeURI(params.title) || '攻略'})
    this.resetData()
  }
  getSlider() {
    let req = {
      Page: 1,
      Limit: 20,
      CatId: this.state.CatId,
      OnHoePage: true
    }
    request(contentListUrl, req).then((rsp) => {
      if (rsp.Code == 0) {
        this.setState({ sliders: rsp.Data })
      }
    })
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
      this.loadData
    )
  }
  onReachBottom() {
    this.loadData()
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        PageCount: 1,
        Count: 0,
        list: []
      },
      this.loadData
    )
  }
  loadData() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit,
      CatId: this.state.CatId
    }
   Taro.showLoading({ title: '...' })
    request(contentListUrl, req).then((rsp) => {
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
  render() {
    let { list, sliders, Count, show2Top, Title } = this.state
    return (
      <View style={{ height: '100vh' }}>
        <CustomBar showHome isBack title={`${Title}(${Count})`}></CustomBar>
        {process.env.TARO_ENV != 'h5' && sliders && sliders.length > 0 && (
          <Swiper
            className='card-swiper round-dot'
            indicatorActiveColor='#0081ff'
            indicatorColor='#8799a3'
            indicatorDots
            circular
            autoplay>
            {sliders.map((v) => (
              <SwiperItem key={v.ID}>
                <Navigator
                  style={{ position: 'relative' }}
                  url={`/pages/content/info?id=${v.ID}`}
                  hoverClass='none'
                  className='swiper-item'>
                  <Image src={fileUrl + v.PictureId} mode='aspectFill' />
                  <View
                    className='padding text-white text-bold text-cur'
                    style={{ position: 'absolute', bottom: '0', left: 0, right: 0 }}>
                    {v.Title}
                  </View>
                </Navigator>
              </SwiperItem>
            ))}
          </Swiper>
        )}
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card article '>
            {list.map((v, index) => (
              <Navigator
                url={`/pages/content/info?id=${v.ID}`}
                className='cu-item shadow animation-slide-left'
                hoverClass='none'
                key={v.ID}>
                <View
                  style={{ animationDelay: `${index * 0.1}s` }}
                  className='cu-item shadow animation-slide-left'>
                  <View className='title'>
                    <View className='text-cut'>{v.Title}</View>
                  </View>
                  <View className='content'>
                    <Image src={fileUrl + v.PictureId} mode='aspectFill'></Image>
                    <View className='desc'>
                      <View className='text-content'>{v.Intro}</View>
                      {process.env.TARO_ENV != 'h5' && (
                        <View className='text-grey text-sm'>
                          <Text className='cuIcon-attention padding-right '>{v.View} </Text>
                          <Text className='cuIcon-likefill padding-right '>{v.LikeCount} </Text>
                          <Text className='cuIcon-communityfill padding-right '>
                            {v.CommentCount}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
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
