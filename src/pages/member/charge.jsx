


import { dispatchInfo } from '@actions/MemberInfo'
import { dispatchSiteInfo } from '@actions/SiteInfo'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import PageFooter from '@components/pageFooter'
import { Text, View } from '@tarojs/components'
import Taro, { requestPayment, showToast } from '@tarojs/taro'
import { chargeRuleUrl, chargeUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'
import { connect } from 'react-redux'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo, dispatchSiteInfo }
)
export default class Charge extends Component {
  constructor(args) {
    super(args)
    this.state = {
      list: []
    }
  }
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: '充值' })
    this.getRules()
    this.props.dispatchSiteInfo()
  }
  getRules() {
    Taro.showLoading({ title: '...' });
    request(chargeRuleUrl, {}).then((rsp) => {
      Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: rsp.Data
        },(prev, next)=>{
         this.getRules()
        })
      } else {
        showToast({ title: rsp.Msg || '获取充值规则失败', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  doCharge=(rule)=>{
    console.log('rule :>> ', rule);
    Taro.showLoading({ title: '...' })
    request(chargeUrl+rule.ID,{}).then(rsp=>{
      Taro.hideLoading()
      if (rsp.Code == 0) {
       if (process.env.TARO_ENV == 'tt') {
         let payment = {
           orderInfo: rsp.Data,
           service: 5,
           success: function(res) {
             console.log('res :>> ', res)
             showToast({ title: res.code == 0 ? '支付成功' : '支付失败' })
             setTimeout(() => {
               Taro.redirectTo({ url: '/pages/member/deallogs' })
             }, 500)
           },
           fail: function(err) {
             console.log('err :>> ', err)
             showToast({ title: '支付失败', icon: 'none' })
             setTimeout(() => {
               Taro.redirectTo({ url: '/pages/member/deallogs' })
             }, 500)
           }
         }
         // eslint-disable-next-line no-undef
         tt.pay(payment)
       } else {
         let payment = {
           ...rsp.Data,
           success: function(res) {
             console.log('res :>> ', res)
             showToast({ title: '支付成功' })
             setTimeout(() => {
               Taro.navigateTo({ url: '/pages/member/deallogs' })
             }, 500)
           },
           fail: function(err) {
             console.log('err :>> ', err)
             showToast({ title: '支付失败', icon: 'none' })
             setTimeout(() => {
               Taro.navigateTo({ url: '/pages/member/deallogs' })
             }, 500)
           }
         }
         requestPayment(payment)
       }
      } else {
        showToast({ title: rsp.Msg || '提交充值请求失败', icon: 'none' })
      }

    }).catch(err=>{
      Taro.hideLoading()
       showToast({ title: '提交充值请求失败', icon: 'none' })
      console.log('err :>> ', err);
    })
  }
  render() {
    let {list } = this.state
    let { info } = this.props

    return (
      <View className='index-Charge'>
        <CustomBar showHome isBack title={`${(info && info.WalletName) ?? '消费金'}充值`} />
        {list && list.length > 0 ? (
          <View className='cu-card margin-top shadow'>
            {list.map((item, index) => (
              <View
                key={item.ID}
                className='cu-item margin-top animation-slide-bottom '
                style={{
                  animationDelay: `${index * 0.1}s`
                }}>
                <View className='cu-bar'>
                  <View className='action'>{item.Name}</View>
                  <View className='action' onClick={this.doCharge.bind(this, item)}>
                    <Text className='cu-tag round bg-red '>去充值</Text>
                  </View>
                </View>
                <View className='content padding'>
                  <View className='text-gray'>
                    充值：￥{item.Amount} 赠送￥{item.GiveAmount}
                  </View>
                  <View className=' padding-top'>{item.Desc}</View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Empty title='没有充值规则哦' />
        )}
        <PageFooter />
      </View>
    )
  }
}
