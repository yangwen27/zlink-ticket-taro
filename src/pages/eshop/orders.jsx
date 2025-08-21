import CustomBar from '@components/CustomBar'
import { ScrollView, View, Image, Text, Button, Navigator } from '@tarojs/components'
import React, { Component } from 'react'
import Taro, { getCurrentInstance, showToast } from '@tarojs/taro'
import { request } from '@utils/request'
import { ordersUrl, orderPayUrl, fileUrl, orderCompleteUrl } from '@utils/apis'
export default class Orders extends Component {
  constructor(args) {
    super(args)
    this.state = {
      orderStatus: [
        { name: '全部', value: '' },
        { name: '待付款', value: 'Created' },
        { name: '待发货', value: 'Payed' },
        { name: '待收货', value: 'Shipping' },
        { name: '已完成', value: 'Complete' }
      ],
      curStatus: '',
      orderList: []
    }
  }
  componentDidMount() {
    this.getOrderList()
  }
  getOrderList() {
    const { curStatus } = this.state
    Taro.showLoading({ title: '加载中...' })
    request(
      ordersUrl,
      {
        OrderStatus: curStatus || null,
        Limit: 65536
      },
      'POST'
    )
      .then((rsp) => {
        Taro.hideLoading()
        if (rsp.Code == 0) {
          this.setState({
            orderList: rsp.Data
          })
        } else {
          showToast({ title: rsp.Msg, icon: 'error' })
        }
      })
      .catch((err) => {
        Taro.hideLoading()
        showToast({ title: '网络异常', icon: 'error' })
      })
  }
  goPay = (item) => {
    Taro.showLoading({ title: '加载中...' })
    request(orderPayUrl, [item.ID])
      .then((rsp) => {
        if (rsp.Code == 0) {
          Taro.hideLoading()
          let payment = {
            ...rsp.Data,
            success: (res) => {
              console.log('res :>> ', res)
              Taro.showToast({ title: '支付成功', icon: 'success' })
              this.getOrderList()
            },
            fail: (err) => {
              console.log('err :>> ', err)
              Taro.showToast({ title: '支付失败', icon: 'none' })
              this.getOrderList()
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
   onPullDownRefresh() {
    this.getOrderList()
  }
  orderComplete = (item) => {
    Taro.showLoading({ title: '加载中...' })
    request(orderCompleteUrl + item.ID)
      .then((rsp) => {
        if (rsp.Code == 0) {
          Taro.hideLoading()
          this.getOrderList()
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
    const { orderStatus, curStatus, orderList } = this.state
    return (
      <View className='index-Orders'>
        <CustomBar showHome isBack title='特产订单' />
        <View className='bg-white nav flex'>
          {orderStatus.map((item) => (
            <View
              className={`cu-item flex-sub ${curStatus === item.value ? 'text-cyan cur' : ''}`}
              key={item.value}
              onClick={() => {
                this.setState({ curStatus: item.value }, this.getOrderList)
              }}
            >
              {item.name}
            </View>
          ))}
        </View>
        <View className='cu-list'>
          {orderList.length == 0 && (
            <View className='flex justify-center text-gray text-lg padding-tb-lg'>暂无订单</View>
          )}
          {orderList.map((item) => (
            <View className='cu-item bg-white  margin-sm' key={item.ID}>
              <View className='cu-bar solid-bottom'>
                <View className='action'>
                  <Text className='text-lg text-bold'>{item.ShopName}</Text>
                </View>
                <View className='action'>
                  <Text className='cu-btn round'>{item.StatusTxt}</Text>
                </View>
              </View>
              {item.Items.length > 1 ? (
                <View className='flex padding-sm align-center solid-bottom'>
                  <ScrollView
                    scrollX
                    className='flex-sub '
                    style={{ whiteSpace: 'nowrap', width: 'calc(100% - 20vw)' }}
                  >
                    {item.Items.map((item2) => (
                      <Navigator
                        hoverClass='none'
                        url={`/pages/eshop/product?id=${item2.ProductId}`}
                        className='cu-avatar  xl margin-left-sm'
                        style={{
                          backgroundImage: `url(${fileUrl}${item2.Img})`,
                          display: 'inline-block'
                        }}
                      ></Navigator>
                    ))}
                  </ScrollView>
                  <View
                    style={{ width: '20vw' }}
                    className='flex flex-direction justify-between align-center'
                  >
                    <Text className='text-grey '>{item.TotalCount}件商品</Text>
                    <Text className='text-red padding-top-sm price'>{item.TotalAmount}</Text>
                  </View>
                </View>
              ) : (
                <View className='flex padding-sm align-center solid-bottom'>
                  <View className='flex-sub flex flex-direction align-start justify-center'>
                    {item.Items.map((item2) => (
                      <View className='flex align-center'>
                        <Navigator
                          hoverClass='none'
                          url={`/pages/eshop/product?id=${item2.ProductId}`}
                          className='cu-avatar  xl margin-left-sm'
                          style={{ backgroundImage: `url(${fileUrl}${item2.Img})` }}
                        ></Navigator>
                        <View className='flex-sub margin-left-sm'>
                          <View>{item2.ProductName}</View>
                          <View className='text-grey'>{item2.SkuName}</View>
                          <View className='text-sm text-grey'>{item2.Remark}</View>
                        </View>
                      </View>
                    ))}
                  </View>
                  <View
                    style={{ width: '20vw' }}
                    className='flex flex-direction justify-between align-center'
                  >
                    <Text className='text-grey '>{item.TotalCount}件商品</Text>
                    <Text className='text-red padding-top-sm price'>{item.TotalAmount}</Text>
                  </View>
                </View>
              )}
              <View className='cu-bar'>
                <View className='action'>
                  {item.Status == 'Created' && (
                    <View
                      className='cu-btn round  bg-red light'
                      onClick={this.goPay.bind(this, item)}
                    >
                      <Text className='cuIcon-sponsor'></Text>支付
                    </View>
                  )}
                  {item.DeliverNo && (
                    <Navigator
                      className='bg-orange cu-btn round  margin-left'
                      hoverClass='none'
                      url={`plugin://kdPlugin/index?num=${item.DeliverNo}&appName=特产商城`}
                    >
                      <Text className='cuIcon-deliver '>查快递</Text>
                    </Navigator>
                  )}
                  {item.Status == 'Shipping' && (
                    <View
                      className='cu-btn round margin-left bg-red'
                      onClick={this.orderComplete.bind(this, item)}
                    >
                      确认收货
                    </View>
                  )}
                </View>
                <View className='action'>
                  <Navigator
                    hoverClass='none'
                    url={`/pages/eshop/orderDetail?id=${item.ID}`}
                    className='text-green'
                  >
                    详情
                  </Navigator>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    )
  }
}
