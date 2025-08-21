import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import config from '@/settings'
import {
  View,
  Swiper,
  SwiperItem,
  Navigator,
  Image,
  Block
} from '@tarojs/components'
import Taro, { getCurrentInstance, } from '@tarojs/taro'
import React, { Component } from 'react'
import { request } from '@utils/request'
import { ticketListUrl, imgUrl } from '@utils/apis'
import TicketItem from '@components/tickets/ticketItem'
import PageFooter from '@components/pageFooter'
import { connect } from 'react-redux'
import './index.scss'
//import { TicketItemGrid } from '../../components/tickets/ticketItem'
@connect((state) => state.TicketCart, {

})
export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      // Count: 0,
      list: [],
      itemToBuy: null,
      showForm: false,
      itemAction: null,
      sliders: []
    }
  }
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: config.AppName })
    let params = getCurrentInstance().router.params
    if (params.fromuser) {
      Taro.setStorageSync('fromuser', params.fromuser)
    }
    this.resetData()
    this.getSlider()
  }

  componentDidShow() {

  }

  getSlider() {
    request(ticketListUrl, { Page: 1, Limit: 8, OnSlider: true }).then((rsp) => {
      if (rsp.Code == 0) {
        this.setState({ sliders: rsp.Data })
      }
    })
  }

  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        PageCount: 1,
        // Count: 0,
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
      Limit: this.state.Limit
    }
    Taro.showLoading({ title: '...' })
    request(ticketListUrl, req)
      .then((rsp) => {
        Taro.hideLoading()
        if (rsp.Code == 0) {
          this.setState({
            list: this.state.list.concat(rsp.Data),
            Page: rsp.Page,
            PageCount: rsp.PageCount
          })
        } else {
          Taro.showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
        }
      })
      .catch(() => Taro.hideLoading())
  }
  onPullDownRefresh() {
    let { itemToBuy, showForm } = this.state
    if (itemToBuy && showForm) {
      // stopPullDownRefresh()
    } else {
      this.setState(
        {
          Page: 0,
          Limit: 10,
          // Count: 0,
          list: [],
          PageCount: 1
        },
        this.loadData
      )
    }
  }
  onReachBottom() {
    let { itemToBuy, showForm } = this.state
    if (itemToBuy && showForm) {
    } else {
      this.loadData()
    }
  }
  config = {
    navigationBarTitleText: config.AppName
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  hideForm = (e) => {
    e.stopPropagation()
    this.setState({ showForm: false, itemToBuy: null, itemAction: null })
  }
  onShareAppMessage() {
    return {
      title: config.AppName
    }
  }
  onShareTimeline() {
    return {
      title: config.AppName
    }
  }
  render() {
    let { list, show2Top, sliders } = this.state

    return (
      <Block>
        <CustomBar title={config.AppName}></CustomBar>
        {sliders && sliders.length > 0 && (
          <Swiper
            className='screen-swiper  round-dot index-screen-swiper'
            indicatorActiveColor='#0081ff'
            indicatorColor='#8799a3'
            indicatorDots
            circular
            autoplay>
            {sliders.map((v) => (
              <SwiperItem key={v.ID}>
                <Navigator
                  style={{ position: 'relative', height: '100%' }}
                  url={`/pages/ticket/info?id=${v.ID}`}
                  hoverClass='none'
                  className='swiper-item'>
                  <Image src={imgUrl + v.ImageIds[v.ImageIds.length - 1]} mode='widthFix' />
                  <View
                    className='padding text-white text-bold text-cur'
                    style={{
                      position: 'absolute',
                      bottom: '0',
                      left: 0,
                      right: 0
                    }}>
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
          <View className='cu-card article  '>
            {list.map((v, index) => (
              <TicketItem className='bg-gray' index={index} item={v} key={v.ID} />
            ))}
          </View>
        )}
        {show2Top && <GoTop />}
        <PageFooter />
        {this.props.ticketCart && this.props.ticketCart.length > 0 && (
          <View
            className='animation-fade'
            style={{ position: 'fixed', bottom: '60px', left: '10px' }}>
            <Navigator
              hoverClass='none'
              url='/pages/ticket/checkout'
              style={{
                width: '60px',
                height: '60px',
                border: '10px var(--orange) solid'
              }}
              className='cu-btn round padding text-xl'>
              <View className='cuIcon-cart text-orange'></View>
              <View className='cu-tag badge text-red'>{this.props.ticketCart.length}</View>
            </Navigator>
          </View>
        )}
      </Block>
    )
  }
}
