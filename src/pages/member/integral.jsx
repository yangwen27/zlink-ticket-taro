import { dispatchInfo } from '@actions/MemberInfo'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Block, Navigator, Text, View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { integralLogsUrl } from '@utils/apis'
import { request } from '@utils/request'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo }
)
export default class Integral extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      list: [],
      capsule: {
        bottom: 40,
        top: 0
      },
      height: 0
    }
  }
  componentDidMount() {
    if (process.env.TARO_ENV != 'h5') {
      const info = Taro.getSystemInfoSync()
      console.log('info :>> ', info)
      const capsule = Taro.getMenuButtonBoundingClientRect()
      console.log('capsule :>> ', capsule)
      this.setState({ height: info.statusBarHeight || 0, capsule: capsule })
    }

    if (!this.props.info) {
      console.log('meiyou info :>> ')
      this.props.dispatchInfo()
    }
    Taro.setNavigationBarTitle({ title: '积分记录' })
  }
  componentDidShow() {
    this.onPullDownRefresh()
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
    request(integralLogsUrl, req)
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
    this.setState(
      {
        Page: 0,
        Limit: 10,
        //Count:0,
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
  render() {
    let { show2Top, list, height, capsule } = this.state
    let { info } = this.props
    return (
      <Block>
        <CustomBar isBack showHome title='积分记录' />
        <View style={{ height: '100px' }}>
          <View
            style={{ top: capsule.bottom + capsule.top - height + 'px', left: 0, right: 0 }}
            className='cu-bar bg-white solid shadow fixed'>
            <View className='action'>
              可用积分:<Text className='text-orange'>{info&& info.Points}</Text>
            </View>
            <View className='action'>
              <Navigator hoverClass='none' className='text-orange' url='/pages/gifts/index'>
                去兑换礼品
              </Navigator>
            </View>
          </View>
        </View>
        {show2Top && <GoTop />}
        {list.length > 0 ? (
          list.map((item, index) => (
            <View key={item.ID} className={`padding ${index % 2 == 0 ? 'bg-gray' : 'bg-white'}`}>
              <View>
                <Text className='text-grey'>{item.Src}</Text>
                <Text
                  className={`margin-lr text-xl ${item.Amount > 0 ? ' text-red' : 'text-green'}`}>
                  {item.Amount}
                </Text>
                <Text style={{ float: 'right' }} className='text-grey margin-top-sm'>
                  {item.CreateTime || ''}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Empty />
        )}
        <PageFooter />
      </Block>
    )
  }
}
