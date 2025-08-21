import { dispatchDel } from '@actions/TicketCart'
import { Button, Text } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { ticketCreateOrderUrl ,wxjsapiUrl} from '@utils/apis'
import { request } from '@utils/request'
import PropTypes from 'prop-types'

let wx;
if(process.env.TARO_ENV=='h5'){
   wx = require('weixin-js-sdk')
}
// import wx from 'weixin-js-sdk';

@connect((state) => state.TicketCart, { dispatchDel })
class TicketCartPay extends Component {
  componentDidMount(){
    if(process.env.TARO_ENV=='h5'){
      this.wxInit()
    }
  }
  stopPropagation(e) {
    e.stopPropagation()
  }
  static options = {
    addGlobalClass: true
  }

  wxInit() {
    if(process.env.TARO_ENV=='h5'){

        request(wxjsapiUrl + encodeURI(window.location.href)).then((rsp) => {
          if (rsp.Code == 0) {
            wx.config({
              timestamp: rsp.Data.Timestamp,
              signature: rsp.Data.Signature,
              appId: rsp.Data.AppId,
              nonceStr: rsp.Data.NonceStr,
              debug: false,
              jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData', 'chooseWXPay']
            })
          }
        })
    }
  }
  doPayment = (e) => {
    e.stopPropagation()
    let order = this.props.ticketCart.filter((x) => x.IsQuickBuy == this.props.isQuick)
    // console.log('order isQuick :>> ', this.props)
    // if (this.props.isQuick) {
    //   console.log('order :>> ', this.props.isQuick)
    //   order.push(this.props.quickBuy)
    // } else {
    //   order = [...this.props.ticketCart]
    // }
    if(order.length==0){
      Taro.showToast({ title: '忘了选择门票吗？',icon:'none' })
      return 
    }
    console.log('orders :>> ', order)
    request(ticketCreateOrderUrl, { Tickets: order }, 'POST', true).then((rsp) => {
      if (rsp.Code == 0) {
        if(!this.props.isQuick){
          this.props.dispatchDel()
        }
        if (process.env.TARO_ENV == 'tt') {
          let payment = {
            orderInfo: rsp.Data,
            service:5,
            success: function(res) {
              console.log('res :>> ', res)
              Taro.showToast({ title: res.code == 0 ? '支付成功' : '支付失败' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/order/list' })
              }, 500)
            },
            fail: function(err) {
              console.log('err :>> ', err)
              Taro.showToast({ title: '支付失败', icon: 'none' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/order/list' })
              }, 500)
            }
          }
          // eslint-disable-next-line no-undef
          tt.pay(payment)
        }else if(process.env.TARO_ENV == 'h5'){
          // let payment = {
          //   ...rsp.Data,
          //   success: function (res) {
          //     console.log("res :>> ", res);
          //     Taro.showToast({ title: "支付成功" });
          //     setTimeout(() => {
          //       Taro.redirectTo({ url: '/pages/order/list' })
          //     }, 500);
          //   },
          //   fail: function (err) {
          //     console.log("err :>> ", err);
          //     Taro.showToast({ title: "支付失败", icon: "none" });
          //     setTimeout(() => {
          //       Taro.redirectTo({ url: '/pages/order/list' })
          //     }, 500);
          //   },
          // };
          wx.chooseWXPay({
            appId: rsp.Data.appId,
            nonceStr: rsp.Data.nonceStr,
            package: rsp.Data.package,
            paySign: rsp.Data.paySign, // "a9bb41bc33064d10f9901f975ae456ef7addaa6c1657b29e29219e91e26d93c9"
            signType: rsp.Data.signType, // "HMAC-SHA256"
            timestamp: rsp.Data.timeStamp, // "1651494955"
            //...rsp.Data,
            function(res) {
              if (res.err_msg == 'get_brand_wcpay_request:ok') {
                // 使用以上方式判断前端返回,微信团队郑重提示：
                //res.err_msg将在用户支付成功后返回ok，但并不保证它绝对可靠。
                console.log('res :>> ', res);
                Taro.showToast({ title: '支付成功' });
                setTimeout(() => {
                  Taro.redirectTo({ url: '/pages/order/list' })
                }, 500);
              } else {
                Taro.showToast({ title: '支付失败', icon: 'none' });
                setTimeout(() => {
                  Taro.redirectTo({ url: '/pages/order/list' })
                }, 500);
              }
            },
          });
        }else if(process.env.TARO_ENV=='swan'){
         let payment = {
           orderInfo: rsp.Data,
           success: function(res) {
             console.log('res :>> ', res)
             Taro.showToast({ title: '支付成功' })
             setTimeout(() => {
               Taro.redirectTo({ url: '/pages/order/list' })
             }, 500)
           },
           fail: function(err) {
             console.log('err :>> ', err)
             Taro.showToast({ title: '支付失败', icon: 'none' })
             setTimeout(() => {
               Taro.redirectTo({ url: '/pages/order/list' })
             }, 500)
           }
         }
         // eslint-disable-next-line no-undef
         swan.requestPolymerPayment(payment)
         //Taro.requestPayment(payment)
        }
        else{
          let payment = {
            ...rsp.Data,
            success: function(res) {
              console.log('res :>> ', res)
              Taro.showToast({ title: '支付成功' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/order/list' })
              }, 500)
            },
            fail: function(err) {
              console.log('err :>> ', err)
              Taro.showToast({ title: '支付失败', icon: 'none' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/order/list' })
              }, 500)
            }
          }
          Taro.requestPayment(payment)
        }
      } else {
        Taro.showToast({ title: rsp.Msg, icon: 'none' })
      }
    })
  }
  render() {
    console.log('render isQuick :>> ', this.props)
    let amount = 0
     let quickBuy = this.props.ticketCart.filter((x) => x.IsQuickBuy == this.props.isQuick)
    quickBuy.forEach((v) => (amount += v.Price))
    console.log('amount', quickBuy,amount)
    // if (this.props.isQuick) {
    //   amount = this.props.quickBuy.Price
    // } else {
    //   this.props.ticketCart.forEach((x) => (amount += x.Price))
    // }
    return (
      <Button onClick={this.doPayment} style={{borderRadius:'0px'}} className='cu-btn cu-bar foot justify-center bg-cyan'>
        需要支付<Text className='price'>{amount.toFixed(2)}</Text>,点击立即支付
      </Button>
    )
  }
}
TicketCartPay.propTypes = {
  isQuick: PropTypes.bool.isRequired
}
TicketCartPay.defaultProps = {
  isQuick: false
}
export default TicketCartPay
