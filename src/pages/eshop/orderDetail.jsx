import CustomBar from '@components/CustomBar'

import { RichText, View, Image, Text, Navigator, Button } from '@tarojs/components'
import React, { Component } from 'react'
import Taro,{ getCurrentInstance, showToast } from '@tarojs/taro'
import { orderInfoUrl, orderPayUrl, fileUrl, orderCompleteUrl, imgUrl } from '@utils/apis'
import { request } from '@utils/request'
export default class OrderDetail extends Component {
  constructor(args) {
    super(args)
    this.state = {
      order:{}
    }
  }
  componentDidShow() {
    this.getOrderDetail()
  }
  onPullDownRefresh() {
    this.getOrderDetail()
    Taro.stopPullDownRefresh()
  }
  async getOrderDetail() {
    const { id } = getCurrentInstance().router.params
    Taro.showLoading({title: '加载中',})
    try {
      const res = await request(orderInfoUrl + id)
      Taro.hideLoading()
      if (res.Code == 0) {
        this.setState({order:res.Data})
      } else {
        showToast({ title: res.Msg, icon: 'none' })
      }
    }catch (e) {
      console.log('e :>> ', e);
      showToast({ title: '网络异常', icon: 'none' })
      Taro.hideLoading()
    }
  }
  goPay= () => {
    const { order } = this.state
    Taro.showLoading({ title: '加载中...' })
    request(orderPayUrl, [order.ID])
      .then((rsp) => {
        if (rsp.Code == 0) {
          Taro.hideLoading()
          let payment = {
            ...rsp.Data,
            success: (res) => {
              console.log('res :>> ', res)
              Taro.showToast({ title: '支付成功', icon: 'success' })
              this.getOrderDetail()
            },
            fail: (err) => {
              console.log('err :>> ', err)
              Taro.showToast({ title: '支付失败', icon: 'none' })
              this.getOrderDetail()
            }
          }
          Taro.requestPayment(payment)
        } else {
          showToast({ title: rsp.Msg, icon: 'error' })
        }
      })
      .catch((err) => {
        Taro.hideLoading()
        showToast({ title: '网络异常', icon: 'error' })
      })
   }
   orderComplete= () => {
      Taro.showLoading({ title: '加载中...' })
    const { order } = this.state

    request(orderCompleteUrl + order.ID)
      .then((rsp) => {
        if (rsp.Code == 0) {
          Taro.hideLoading()
          this.getOrderDetail()
        } else {
          showToast({ title: rsp.Msg, icon: 'error' })
        }
      })
      .catch((err) => {
        Taro.hideLoading()
        showToast({ title: '网络异常', icon: 'error' })
      })
   }
  render() {
    const { order } = this.state
    return (
      <View className='index-OrderDetail'>
        <CustomBar showHome isBack title='订单详情' />
        <View className='margin-sm  radius'>
          <View className='cu-bar solid-bottom bg-white'>
            <View className='action text-cut '>
              <Text className='cuIcon-shop' style={{ marginLeft: '0rpx' }}></Text>
              {order.ShopName}
            </View>
            <View className='action'>{order.SerialNo}</View>
          </View>
          <View className='cu-list menu-avatar '>
            {order.Items?.map((item) => (
              <View className='cu-item solid-bottom' key={item.ID}>
                <Navigator
                  hoverClass='none'
                  url={`/pages/eshop/product?id=${item.ProductId}`}
                  className='cu-avatar radius lg '
                  style={{ backgroundImage: `url(${imgUrl}${item.ProductImg[0]})` }}
                ></Navigator>
                <View className='content'>
                  <View className='text-grey text-sm text-cut'>{item.ProductName}</View>
                  <View className='text-gray text-sm text-cut'>{item.SkuName}</View>
                  <View className='text-gray text-sm text-cut'>{item.Remark}</View>
                </View>
                <View className='action'>
                  <View className='text-gray text-sm'>x{item.Count}</View>
                  <View className='text-price text-lg'>{(item.Price * item.Count).toFixed(2)}</View>
                </View>
              </View>
            ))}
          </View>
          <View className='cu-card padding-sm margin-tb-sm bg-white'>
            <View className='solid-bottom padding-tb-sm text-cut'>
              <Text className='cuIcon-phone'></Text>
              {order.Consignee} {order.Phone}
            </View>
            <View className=' padding-tb-sm text-cut'>
              <Text className='cuIcon-locationfill'></Text>
              {order.Address}
            </View>
          </View>
          <View className='cu-list menu'>
            <View className='cu-item'>
              <View className='content2'>订单状态</View>
              <View className='content text-right'>{order.StatusTxt}</View>
            </View>
            <View className='cu-item'>
              <View className='content2'>支付金额</View>
              <View className='content text-right text-price text-bold'>
                {order.PayAmount?.toFixed(2)}
              </View>
            </View>
            {order.PaymentTransferNo && (
              <View className='cu-item'>
                <View className='content2'>付款单号</View>
                <View className='content text-right '>{order.PaymentTransferNo}</View>
              </View>
            )}

            <View className='cu-item'>
              <View className='content2'>创建时间</View>
              <View className='content text-right '>{order.CreateTime}</View>
            </View>
            <View className='cu-item'>
              <View className='content2'>备注</View>
              <View className='content text-right '>{order.Remark || '-'}</View>
            </View>
            {order.DeliverDate && (
              <View className='cu-item'>
                <View className='content'>发货时间</View>
                <View className='content text-right '>{order.DeliverDate}</View>
              </View>
            )}
            {order.DeliverNo && (
              <View className='cu-item'>
                <View className='content2'>快递单号</View>
                <View className='content text-right'>
                  <Navigator
                    hoverClass='none'
                    url={`plugin://kdPlugin/index?num=${order.DeliverNo}&appName=特产商城`}
                  >
                    {order.DeliverNo} <Text className='cuIcon-deliver text-grey'>查看</Text>
                  </Navigator>
                </View>
              </View>
            )}
            <View className='cu-item'>
              <View className='content2'>商家地址</View>
              <View className='content text-right '>{order.ShopAddress || '-'}</View>
            </View>
            <View className='cu-item'>
              <View className='content2'>商家电话</View>
              <View className='content text-right '>{order.ShopPhone || '-'}</View>
            </View>
          </View>
        </View>
        {(order.Status == 'Refunding' || order.Status == 'Refunded') && (
          <View className='margin-sm bg-white radius'>
            <View className='cu-bar solid-bottom'>
              <View className='action text-cut '>退款信息</View>
            </View>
            <View className='cu-list menu'>
              <View className='cu-item'>
                <View className='content'>退款金额</View>
                <View className='content text-right text-price'>{order.RefountAmount}</View>
              </View>
              <View className='cu-item'>
                <View className='content'>退款时间</View>
                <View className='content text-right'>{order.RefundDateTime}</View>
              </View>
              <View className='cu-item'>
                <View className='content'>备注</View>
                <View className='content text-right'>{order.RefundRemark}</View>
              </View>
            </View>
          </View>
        )}
        <View className='margin-xl padding-xl text-center'>
          <View className='text-grey'>订单有疑问与商家联系</View>
        </View>
        <View className='margin-xl padding-xl'></View>
        <View className='cu-bar foot bg-white  border shop padding-lr'>
          <Button className=' bg-white cu-btn' openType='contact'>
            <Text className='cuIcon-service text-green'></Text>客服
          </Button>
          {order.Status == 'Created' && (
            <View className=' bg-red cu-btn round' onClick={this.goPay}>
              <Text className='cuIcon-sponsor '></Text>付款
            </View>
          )}
          {order.DeliverNo && (
            <Navigator
              className='bg-orange cu-btn round'
              hoverClass='none'
              url={`plugin://kdPlugin/index?num=${order.DeliverNo}&appName=特产商城`}
            >
              <Text className='cuIcon-deliver '>查快递</Text>
            </Navigator>
          )}
          {order.Status == 'Shipping' && (
            <View className=' bg-green cu-btn round' onClick={this.orderComplete}>
              确认收货
            </View>
          )}
        </View>
      </View>
    )
  }
}
