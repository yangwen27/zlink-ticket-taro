import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import { Button, Checkbox, CheckboxGroup, Navigator, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { ticketOrderListUrl, ticketOrderPayUrl,wxjsapiUrl } from '@utils/apis'
import { request } from '@utils/request'

let wx;
if(process.env.TARO_ENV=='h5'){
   wx = require('weixin-js-sdk')
}
// import wx from 'weixin-js-sdk';

export default class List extends Component {
  constructor(props) {
    super(props)
    this.state = {
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      CatId: null,
      Count: 0,
      list: [],
      selectCount: 0
    }
  }
  componentDidMount() {
    this.resetData()
    if(process.env.TARO_ENV=='h5'){
      this.wxInit()
    }
    Taro.setNavigationBarTitle({ title: '待支付的票据' })

  }
  wxInit() {
    request(wxjsapiUrl + encodeURI(window.location.href)).then((rsp) => {
      if (rsp.Code == 0) {
        wx.config({
          timestamp: rsp.Data.Timestamp,
          signature: rsp.Data.Signature,
          appId: rsp.Data.AppId,
          nonceStr: rsp.Data.NonceStr,
          debug: false,
          jsApiList: [
            'updateAppMessageShareData',
            'updateTimelineShareData',
            'chooseWXPay',
          ],
        });
      }
    });
  }
  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        PageCount: 1,
        Count: 0,
        list: [],
        selectCount: 0
      },
      this.loadData
    )
  }
  onReachBottom() {
    this.loadData()
  }
  onPullDownRefresh() {
    this.resetData()
  }
  loadData() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit,
      CatId: this.state.CatId,
      OrderStatus: 0
    }
    Taro.showLoading({ title: '...' })
    request(ticketOrderListUrl, req)
      .then((rsp) => {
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
      })
      .catch(() => Taro.hideLoading())
  }
  componentDidHide() {}

  goPay = (val, e) => {
    e.stopPropagation()
    this.doPay({ Ids: [val.ID] })
  }
  selectItem = (e) => {
    e.stopPropagation()
    console.log('selectCount', e.detail)
    let ids = e.detail.value
    if (ids) {
      this.state.list.forEach((x) => {
        for (let i = 0; i < ids.length; i++) {
          if (ids[i] == x.ID) {
            x.selected = true
            break
          } else {
            x.selected = false
          }
        }
      })
      let selectCount = this.state.list.filter((x) => x.selected == true).length
      this.setState({ selectCount: selectCount })
      console.log('selectCount', selectCount)
      console.log('this.state.list :>> ', this.state.list)
    }
  }
  doGroupPay = () => {
    let ids = []
    this.state.list.forEach((x) => {
      if (x.selected == true) {
        ids.push(x.ID)
      }
    })
    if (ids.length > 0) {
      this.doPay({ Ids: ids })
    }
  }
  doPay(req) {
    Taro.showLoading({ title: '...' })
    request(ticketOrderPayUrl, req, 'POST', true).then((rsp) => {
      Taro.hideLoading()
      if (rsp.Code == 0) {
        if (process.env.TARO_ENV == 'tt') {
          let payment = {
            orderInfo: rsp.Data,
            service:5,
            success: function(res) {
              console.log('res :>> ', res)
              Taro.showToast({ title: res.code==0?'支付成功':'支付失败' })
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
        }else if ( process.env.TARO_ENV == 'swan') {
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
          swan.pay(payment)
        } else if (process.env.TARO_ENV == 'h5') {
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
                console.log('res :>> ', res)
                Taro.showToast({ title: '支付成功' })
                setTimeout(() => {
                  Taro.redirectTo({ url: '/pages/order/list' })
                }, 500)
              } else {
                Taro.showToast({ title: '支付失败', icon: 'none' })
                setTimeout(() => {
                  Taro.redirectTo({ url: '/pages/order/list' })
                }, 500)
              }
            }
          })
        } else {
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
    }).catch(()=>Taro.hideLoading())
  }
  render() {
    let { list, Count, show2Top, selectCount } = this.state
    return (
      <View>
        <CustomBar isBack showHome title={`待支付的票据(${Count})`}></CustomBar>
        {list.length == 0 ? (
          <Empty />
        ) : (
          <CheckboxGroup onChange={this.selectItem}>
            <View className='cu-card article'>
              {list.map((v, index) => (
                <View
                  style={{ animationDelay: `${index * 0.1}s` }}
                  className='cu-item  shadow animation-slide-left'
                  key={v.ID}>
                  <View className='title'>
                    <View className='text-cut'>{v.TicketName}</View>
                  </View>
                  <View className='content align-center'>
                    <View className='desc'>
                      <Navigator
                        hoverClass='none'
                        url={`/pages/order/info?id=${v.ID}`}>
                        <View className='text-content' style={{ height: 'auto' }}>
                          <Text>{v.Intro}</Text>
                        </View>
                        <View className=''>剩余次数:{v.TotalCount - v.UsedCount}</View>
                        <View className='text-gray text-sm'> 查看详情...</View>
                      </Navigator>
                    </View>
                    <View className='flex flex-direction align-center justify-center'>
                      <Checkbox value={v.ID} checked={v.selected == true}>
                        选择
                      </Checkbox>
                      {/* <CheckboxGroup onChange={this.selectItem.bind(this, v)}></CheckboxGroup> */}
                      <Button
                        onClick={this.goPay.bind(this, v)}
                        className='cu-btn margin-top round bg-green'>
                        <Text className='cuIcon-recharge'></Text> 付款
                      </Button>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </CheckboxGroup>
        )}
        {show2Top && <GoTop />}
        {selectCount > 0 && (
          <Button onClick={this.doGroupPay} className='float-bottom-btn bg-green'>
            合拼支付{selectCount}张票
          </Button>
        )}
        <PageFooter />
      </View>
    )
  }
}
