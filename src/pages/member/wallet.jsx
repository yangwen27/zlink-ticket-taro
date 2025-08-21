import { dispatchInfo } from '@actions/MemberInfo'
import { dispatchSiteInfo } from '@actions/SiteInfo'
import CustomBar from '@components/CustomBar'
import Loading from '@components/Loading'
import PageFooter from '@components/pageFooter'
import { Block, Navigator, Text, View } from '@tarojs/components'
import { navigateTo, showToast } from '@tarojs/taro'
import { wssClient } from '@utils/request'
import React, { Component } from 'react'

import { connect } from 'react-redux'
import { QRCode } from 'taro-code'
import './wallet.scss'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo, dispatchSiteInfo }
)
export default class Wallet extends Component {
  constructor(args) {
    super(args)
    this.state = {
      showLoading: false,
      qrcode: ''
    }
  }

  componentDidMount() {
    this.mounted = true
    this.props.dispatchInfo()
    this.props.dispatchSiteInfo()
  

  }
  componentWillUnmount() {
     if (this.wss) {
       console.log('componentWillUnmount close wss :>> ')
       this.wss.close()
       this.wss = null
     }
     if(this.timer){
       clearTimeout(this.timer)
     }
      if (this.timers2) {
        clearTimeout(this.timers2)
      }
       this.mounted = false
  }
  componentDidShow() {
    this.mounted = true
    this.openWss()
  }
  requestQrcode() {
    var req = {
      Type: 'qrpay',
      Message: 'create',
      RequestId: Date.now
    }
    this.wss.send({ data: JSON.stringify(req) })
    this.timer = setTimeout(() => {
      this.requestQrcode()
    }, 50000)
  }
  openWss() {
    if(!this.mounted){
       if (this.wss) {
         this.wss.close()
         this.wss = null
       }
       if (this.timer) {
         clearTimeout(this.timer)
       }
       if (this.timers2) {
         clearTimeout(this.timers2)
       }
      return;
    }
    var wss = wssClient('/account/pay')
    wss
      .then((task) => {
        console.log('show :>> task', task)
        this.wss = task
        task.onOpen(() => {
          this.requestQrcode()
        })
        task.onMessage((msg) => {
          let rsp = JSON.parse(msg.data)
          console.log('onMessage: ', rsp)
          if (rsp.Code != 0) {
            showToast({ title: rsp.Msg, icon: 'none' })
            return
          }
          if (rsp.Type == 'qrpay_rsp') {
            //跳转到订单详情
            navigateTo({ url: '/pages/member/deallogs' })
          } else if (rsp.Type == 'qrpay') {
            this.setState({ qrcode: rsp.Data })
          }
        })
        task.onError((e) => {
          console.log('onError: ', e)
          this.timers2 = setTimeout(() => {
            this.openWss()
          }, 1000)
        })
        task.onClose(function(e) {
          console.log('onClose: ', e)
        })
      })
      .catch((err) => {
        console.log('err :>> ', err)
      })
  }
  componentDidHide() {
    console.log('close wss :>> ')
    if (this.wss) {
      console.log('close wss :>> ')
      this.wss.close()
      this.wss=null
    }
    if (this.timer) {
      clearTimeout(this.timer)
    }
    if(this.timers2){
      clearTimeout(this.timers2)
    }
    this.mounted = false
  }

  render() {
    let {  qrcode } = this.state
    console.log('this.dtate :>> ', this.state)
    let { info } = this.props
    return (
      <View className='index-Wallet'>
        <CustomBar showHome isBack title={(info && info.WalletName) || '消费金'} />
        <View className='cu-bar solid'>
          <View className='action'>
          <Navigator
            url='/pages/member/deallogs'
            hoverClass='none'
            className='text-center align-center text-orange'>
          <Text className='cuIcon-list'></Text>交易记录
        </Navigator>
          </View>
          <Navigator hoverClass='none' url='/pages/member/charge' className='action'>
            <Text className='cu-btn bg-red round'>充值</Text>
          </Navigator>
        </View>
        <View className='nav-list margin-top '>
          <View className='nav-li bg-red padding'>
            <View className='nav-title'>本金</View>
            <View className='nav-name'>￥{info && info.Balance}</View>
            <Text className='cuIcon-pay'></Text>
          </View>
          <View className='nav-li bg-purple padding'>
            <View className='nav-title'>赠金</View>
            <View className='nav-name'>￥{info && info.GiveBalance}</View>
            <Text className='cuIcon-vipcard'></Text>
          </View>
        </View>
        <View className='padding margin flex-sub'>
          <View className='flex justify-center align-center flex-direction'>
            {qrcode && (
              <Block>
                <View className='text-xxl text-bold  padding'>我的付款码</View>
                <QRCode
                  text={qrcode}
                  size={200}
                  scale={4}
                  errorCorrectLevel='M'
                  typeNumber={2}></QRCode>
                <View className='text-xl text-orange padding'>
                  {qrcode.substring(0, 2)}{' '}
                  {qrcode
                    .substring(2)
                    .replace(/\s/, '')
                    .replace(/([0-9]{4})(?=[0-9])/g, '$1 ')}
                </View>
              </Block>
            )}
            {!qrcode && <View className='padding margin'>正在生成付款码</View>}
            <View className=''>每分钟自动刷新</View>
            <View className='text-bold text-xl'>请向商家出示付款码</View>
          </View>
        </View>
       
        <PageFooter />
      </View>
    )
  }
}