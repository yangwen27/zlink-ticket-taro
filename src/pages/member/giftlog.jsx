import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import { QRCode } from 'taro-code'
import { View, Text, Navigator } from '@tarojs/components'
import { request } from '@utils/request'
import { giftLogUrl, fileUrl } from '@utils/apis'
import { connect } from 'react-redux'
import { dispatchInfo } from '@actions/MemberInfo'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo }
)
export default class Gifts extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Payed: false,
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      Count: 0,
      list: [],
      curGift: null,
      capsule: {
        bottom: 40,
        top: 0
      }
    }
  }
  componentDidMount() {
    this.loadPage()
    const info = Taro.getSystemInfoSync()
    this.setState({ height: info.statusBarHeight||0 })
    if (process.env.TARO_ENV != 'h5') {
      const capsule = Taro.getMenuButtonBoundingClientRect()
      this.setState({ capsule: capsule })
    }
    Taro.setNavigationBarTitle({ title: '我的兑换' })

  }
  loadPage() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit,
      IsPayed: this.state.Payed
    }
   Taro.showLoading({ title: '...' })
    request(giftLogUrl, req,'POST',true).then((rsp) => {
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
        setTimeout(() => {
          Taro.navigateBack({delta:1})
        }, 1500);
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
  showDialog = (item, e) => {
    e.stopPropagation()
    this.setState({ curGift: item })
    console.log('item :>> ', item)
  }

  render() {
    let { show2Top, list, height, capsule, Count, curGift } = this.state
    let { info } = this.props
    return (
      <View>
        <CustomBar title={`我的兑换(共${Count}件)`} showHome isBack />
        <View className='cu-bar'>
          <View
            style={{
              zIndex: 1000,
              left: 0,
              right: 0,
              top: capsule.bottom + capsule.top - height + 'px'
            }}
            className='cu-bar bg-white fixed shadow solid'>
            <View className='action'>
              <Text className='cuIcon-title text-orange'>可用积分</Text>
              <Text className=''>{info.Points}</Text>
            </View>
            <View className='action'>
              <Navigator url='/pages/gifts/index' hoverClass='none'>
                <Text className='text-orange'>去兑换</Text>
              </Navigator>
            </View>
          </View>
        </View>
        {show2Top && <GoTop />}
        {list && list.length > 0 ? (
          <View
            style={{ backgroundColor: 'var(--ghostWhite)' }}
            className='cu-list menu-avatar margin-top'>
            {list.map((item) => (
              <View
                key={item.ID}
                className={`${item.IsComplete &&
                  'gray'} cu-item margin-bottom  margin-lr-sm solid`}>
                <View
                  className='cu-avatar round lg'
                  style={{ backgroundImage: `url(${fileUrl + item.PhotoId})` }}></View>
                <View className='content'>
                  <View className='text-gray'>{item.GiftName}</View>
                  <View className='text-gray text-sm flex flex-direction'>
                    <Text className='text-cut text-red'>积分:{item.Amount.toLocaleString()}</Text>
                    <Text className='text-cut '>时间:{item.CreateTime}</Text>
                  </View>
                </View>
                {!item.IsComplete && (
                  <View className='action'>
                    <View className=''>
                      <Text
                        onClick={this.showDialog.bind(this, item)}
                        className='bg-orange round padding-sm lg cuIcon-qrcode'></Text>
                    </View>
                  </View>
                )}
                {item.IsComplete && (
                  <View className='action'>
                    <View>已核销</View>
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          <Empty />
        )}
        {
          <View className={`cu-modal  ${curGift && 'show'}`}>
            <View className='cu-dialog'>
              <View className=' padding flex align-center flex-direction'>
                <View className='padding text-xl text-bold'>{curGift && curGift.GiftName}</View>
                <QRCode
                  text={(curGift && curGift.SerialNo) || '0'}
                  size={200}
                  scale={4}
                  errorCorrectLevel='M'
                  typeNumber={2}></QRCode>
                <View className='padding text-xl text-bold'>{curGift && curGift.SerialNo}</View>
                <View className=' text-xl text-bold'>出示二维码核销</View>
              </View>
              <View className='flex justify-around'>
                <View
                  onClick={this.showDialog.bind(this, null)}
                  style={{ flex: 1 }}
                  className='cu-btn padding-xl line-cyan'>
                  关闭
                </View>
              </View>
            </View>
          </View>
        }
      </View>
    )
  }
}
