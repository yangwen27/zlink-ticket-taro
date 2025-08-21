import config from '@/settings'

import CustomBar from '@components/CustomBar'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import {
  Block, Navigator, View
} from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import { pageConfUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'
import AABWithText from '../../components/zlink/aabWithText'
import FourItem from '../../components/zlink/fourItem'
import FourItemWithText from '../../components/zlink/fourItemWithText'
import FullScreenSlider from '../../components/zlink/fullScreenSlider'
import OnePic from '../../components/zlink/onePic'
import QuickMenus from '../../components/zlink/quickMenus'
import SliderTickets from '../../components/zlink/sliderTickets'
import './index.scss'
//import { TicketItemGrid } from '../../components/tickets/ticketItem'


export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      show2Top: false,
      // Count: 0,
      pageData: {},
      itemToBuy: null,
      showForm: false,
    }
  }
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: config.AppName })
  }

  componentDidShow() {
    let params = getCurrentInstance().router.params
    if (params.fromuser) {
      Taro.setStorageSync('fromuser', params.fromuser)
    }
    this.loadData()
  }
  loadData() {
    Taro.showLoading({ title: '...' })
    request(pageConfUrl, {})
      .then((rsp) => {
        Taro.hideLoading()
        if (rsp.Code == 0) {
          this.setState({
            pageData: rsp.Data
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
      this.loadData
    }
  }
  config = {
    navigationBarTitleText: config.AppName
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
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
    let { pageData, show2Top} = this.state

    return (
      <Block>
        <CustomBar title={config.AppName}></CustomBar>
        {pageData &&
          pageData.Items &&
          pageData.Items.map((item) => (
            <View key={item.index}>
              {item.kind == 'fullslider' && <FullScreenSlider configs={item} />}
              {item.kind == 'menus' && <QuickMenus configs={item} />}
              {item.kind == 'onepic' && <OnePic configs={item} />}
              {item.kind == 'fouritem' && <FourItem configs={item} />}
              {item.kind == 'fouritemwithtext' && <FourItemWithText configs={item} />}
              {item.kind == 'aabwithtext' && <AABWithText configs={item} />}
              {item.kind == 'ticket' && <SliderTickets />}
            </View>
          ))}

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
