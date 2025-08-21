import CustomBar from '@components/CustomBar'
import { Button, Form, Input, Picker, Radio, RadioGroup, Text, View ,Block,ScrollView
} from '@tarojs/components'
import Taro, { getCurrentInstance, showToast } from '@tarojs/taro'
import React, { Component } from 'react'
import {
  ticketOrderInfoUrl,
  ticketOrderPayUrl,
  ticketOrderRefoundUrl,
  ticketBookingUrl,
  wxjsapiUrl
} from '@utils/apis'
import { request } from '@utils/request'
import TicketQr from '@components/tickets/TicketQr'

let wx;
if(process.env.TARO_ENV=='h5'){
   wx = require('weixin-js-sdk')
}
// import wx from 'weixin-js-sdk';

class Info extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isShowBooking: false,
      item: {},
    }
  }
  componentDidMount() {
    this.loadData()
    if (process.env.TARO_ENV == 'h5') {
      this.wxInit()
    }
    Taro.setNavigationBarTitle({ title: '门票' })
  }
  onPullDownRefresh() {
    this.loadData()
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
          jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData', 'chooseWXPay']
        })
      }
    })
  }
  loadData() {
    let router = getCurrentInstance().router
    request(ticketOrderInfoUrl + router.params.id, {}, 'GET').then((rsp) => {
      if (rsp.Code == 0) {
        this.setState({ item: rsp.Data })
      } else {
        Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        setTimeout(() => {
          Taro.navigateBack({ delta: 1 })
        }, 1800)
      }
    })
  }

  goPay = (e) => {
    e.stopPropagation()
    request(ticketOrderPayUrl, { Ids: [this.state.item.ID] }, 'POST', true).then((rsp) => {
      if (rsp.Code == 0) {
        if (process.env.TARO_ENV == 'tt') {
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
          tt.pay(payment)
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

          console.log('payment :>> ', payment)
          Taro.requestPayment(payment)
        }
      } else {
        Taro.showToast({ title: rsp.Msg, icon: 'none' })
      }
    })
  }
  refound = (e) => {
    e.stopPropagation()
    Taro.showModal({
      title: '确定要退票吗？',
      content: '提交后金额将原路退回',
      success: (res) => {
        if (res.confirm) {
          console.log('用户点击确定')
          Taro.showLoading({ title: '...' })
          request(ticketOrderRefoundUrl + this.state.item.ID, {}, 'POST', true).then(
            (rsp) => {
              Taro.hideLoading()
              if (rsp.Code == 0) {
                Taro.showToast({ title: '操作成功', icon: 'none' })
                setTimeout(() => {
                  Taro.navigateBack({ delta: 1 })
                }, 1800)
              } else {
                Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
                setTimeout(() => {
                  Taro.navigateBack({ delta: 1 })
                }, 1800)
              }
            },
            (err) => {
              Taro.hideLoading()
              this.loadData()
            }
          )
        } else if (res.cancel) {
          console.log('用户点击取消')
        }
      }
    })
  }
  showBooking = (e) => {
    e.stopPropagation()
    console.log('e showBooking:>> ', e)
    this.setState({ isShowBooking: !this.state.isShowBooking, curBookInfo:this.state.item.Bookings[0] })
  }
  setBookingInfo = (val) => {
    console.log('curBookInfo :>> ', val)
    this.setState({ curBookInfo: val })
  }
  onDateChange = (e) => {
    console.log('e :>> ', e)
    let item = this.state.item
    let cur = item.Bookings[e.detail.value]
    console.log('cur :>> ', cur)
    this.setState({ Booking: cur })
  }
  doAdd = (e) => {
      let val = e.detail.value
      for (let k in val) {
        if (val[k] == '') {
          Taro.showToast({ title: '请填写完整预约信息', icon: 'error' })
          return;
        }
      }
    request(ticketBookingUrl, val)
      .then((rsp) => {
        if (rsp.Code == 0) {
          showToast({ title: '预约成功' })
          this.loadData()
          this.setState({ isShowBooking: false })
        } else {
          showToast({ title: rsp.Msg || '预约失败', icon: 'none' })
        }
      })
      .catch((err) => {
        console.log('err :>> ', err)
        showToast({ title: '预约失败', icon: 'none' })
      })
  }
  render() {
    let { item, isShowBooking,curBookInfo } = this.state
    if (!item) {
      return <View></View>
    }
    return (
      <View style={{ height: '100vh' }} className='index'>
        <CustomBar isBack showHome title='门票'></CustomBar>
        {item && (
          <View>
            <View className='padding bg-gray'>
              <View className='text-bold text-xl text-cut'>{item.TicketName}</View>
              <View>
                售价:<Text className='price text-red text-xl text-bold'>{item.Amount}</Text>
                <Text className='padding-left'>{`剩余可用次数:${item.TotalCount -
                  item.UsedCount}`}</Text>{' '}
              </View>
            </View>
            <View className='solid-top padding bg-gray'>
              <View className='text-bold text-cut'>门票说明</View>
              <View>
                <Text>{item.TicketDesc}</Text>
              </View>
              <View>
                <Text>{item.TicketMemo}如有疑问请与客服联系</Text>
              </View>
              {item.HasBooking && item.OrderStatus != 'Created' && (
                <View>
                  <View className='text-red'>需要预约方可使用</View>
                  {item.BookingInfo && (
                    <View>
                      <View>预约信息：</View>
                      日期：{item.BookingInfo.Date.substring(0, 10)} {item.BookingInfo.BookingText}

                    </View>
                  )}
                  <Button onClick={this.showBooking} className='cu-btn bg-cyan'>
                    {item.IsBooking ? '改签' : '点击预约'}
                  </Button>
                </View>
              )}
            </View>
            <View>
              {item.OrderStatus == 'Created' && (
                <Button onClick={this.goPay} className='cu-btn bg-green round margin'>
                  立即支付
                </Button>
              )}
              {item.OrderStatus == 'Payed' && (
                <Button onClick={this.refound} className='cu-btn bg-orange round margin'>
                  退票
                </Button>
              )}
            </View>
            <View>
              {item.OrderStatus == 1 && item.TotalCount - item.UsedCount > 0 && (
                item.FaceTicket?<View className='text-center padding margin'>刷脸通行</View>: <TicketQr item={item} showIntro={false} />
              )}
            </View>

            {item.CheckLogs && item.CheckLogs.length > 0 && (
              <View className=' bg-white'>
                <View className='cu-bar solid-bottom padding-lr'>
                  <View className='cuIcon-title '>使用记录</View>
                </View>
                <View className='cu-list padding'>
                  {item.CheckLogs.map((v) => (
                    <View className='cu-item solid-bottom flex' key={v.ID}>
                      <View className='cu-avatar round bg-green'>{v.CheckDeviceWay}</View>
                      <View style={{ flex: 1 }} className='flex padding-lr flex-direction'>
                        <Text>
                          检票:{v.CheckDeviceName},{v.CreateTime}
                        </Text>
                        <Text>备注:{v.Remark || ''}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
            <View
              className={`cu-modal bottom-modal ${isShowBooking ? 'show' : ''}`}
              onClick={this.showBooking}>
              <Form
                className='cu-dialog form text-left text-xl'
                onClick={(e) => e.stopPropagation()}
                onSubmit={this.doAdd}>
                <View className='cu-bar bt-gray justify-end solid-bottom'>
                  <View className='content'>请填写预约信息</View>
                  <View className='action' onClick={this.showBooking}>
                    <Text className='cuIcon-close text-red'></Text>
                  </View>
                </View>
                {item.Bookings && item.Bookings.length > 0 && (
                  <Block>
                    <View className='cu-form-group'>
                      <View className='title booking-title'>
                        <Text className='text-red'>*</Text>预约日期
                      </View>
                      <ScrollView className='booking-date nav' scrollLeft='0' scrollX>
                        <RadioGroup name='BookingId'>
                          {item.Bookings.map((x) => (
                            <Radio
                              className='radio'
                              key={x.Date}
                              value={x.ID}
                              onClick={this.setBookingInfo.bind(this, x)}>
                              {x.Date.substr(5, 5)}
                            </Radio>
                          ))}
                        </RadioGroup>
                      </ScrollView>
                    </View>
                    {curBookInfo && (
                      <View className='cu-form-group'>
                        <View className='title booking-title'>
                          <Text className='text-red'>*</Text>预约时段
                        </View>
                        <Input className='hide' name='BookingDate' value={curBookInfo.Date} />
                        <ScrollView className='booking-date nav' scrollLeft='0' scrollX>
                          <RadioGroup name='BookingText'>
                            <Radio className='radio' value={curBookInfo.Text1}>
                              {curBookInfo.Text1}({curBookInfo.Value1})
                            </Radio>
                            <Radio className='radio' value={curBookInfo.Text2}>
                              {curBookInfo.Text2}({curBookInfo.Value2})
                            </Radio>
                          </RadioGroup>
                        </ScrollView>
                      </View>
                    )}
                    <View className='cu-form-group'>
                      <Input className='hide' name='TicketId' value={item.TicketId} />
                      <Input className='hide' name='TicketOrderSerialNo' value={item.SerialNo} />
                      <View className='title'>
                        <Text className='text-red'>*</Text>身份证号
                      </View>
                      <Input name='IdNo' placeholder='请输入身份证号码' />
                    </View>
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>手机号码
                      </View>
                      <Input name='Mobile' placeholder='请输入手机号码' />
                    </View>
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>姓名
                      </View>
                      <Input name='UserName' placeholder='请输入姓名' />
                    </View>
                  </Block>
                )}

                <View className='cmd-btn flex '>
                  <Button
                    onClick={this.showBooking}
                    formType='reset'
                    className='cu-btn flex-sub padding-xl bg-orange'>
                    取消
                  </Button>
                  <Button formType='submit' className='cu-btn flex-sub padding-xl  bg-cyan'>
                    确定
                  </Button>
                </View>
              </Form>
            </View>
          </View>
        )}
      </View>
    )
  }
}
export default Info
