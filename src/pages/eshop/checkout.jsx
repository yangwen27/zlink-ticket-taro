import CustomBar from '@components/CustomBar'

import { Form, View, Input, Button, Text } from '@tarojs/components'
import React, { Component } from 'react'
import Taro, { getCurrentInstance, showToast } from '@tarojs/taro'
import { request } from '@utils/request'
import { createOrderUrl, productsUrl, imgUrl } from '@utils/apis'
export default class EshopCheckout extends Component {
  constructor(args) {
    super(args)
    this.state = {
      cart: Taro.getStorageSync('shop_cart') || [],
      isPosting: false
    }
  }
  componentDidShow() {
    let cart = Taro.getStorageSync('shop_cart') || []
    //计算总额
    let totalAmount = cart
      .reduce((total, item) => {
        return total + parseFloat(item.Price) * parseFloat(item.Count)
      }, 0)
      .toFixed(2)
    this.setState({ cart, totalAmount })
    this.setState({ cart })
  }
  removeItem = (item) => {
    let cart = this.state.cart.filter((i) => i.SkuId != item.SkuId)
    Taro.setStorageSync('shop_cart', cart)
    //计算总额
    let totalAmount = cart
      .reduce((total, item) => {
        return total + parseFloat(item.Price) * parseFloat(item.Count)
      }, 0)
      .toFixed(2)
    this.setState({ cart, totalAmount })
  }
  reduceCount = (item) => {
    let cart = this.state.cart
      .map((i) => {
        if (i.SkuId == item.SkuId) {
          if (i.Count > 1) i.Count--
        }
        return i
      })
      .filter((i) => i.Count > 0)
    Taro.setStorageSync('shop_cart', cart)
    //计算总额
    let totalAmount = cart
      .reduce((total, item) => {
        return total + parseFloat(item.Price) * parseFloat(item.Count)
      }, 0)
      .toFixed(2)
    this.setState({ cart, totalAmount })
  }
  addCount = (item) => {
    let cart = this.state.cart
      .map((i) => {
        if (i.SkuId == item.SkuId) {
          i.Count++
        }
        return i
      })
      .filter((i) => i.Count > 0)
    Taro.setStorageSync('shop_cart', cart)
    //计算总额
    let totalAmount = cart
      .reduce((total, item) => {
        return total + parseFloat(item.Price) * parseFloat(item.Count)
      }, 0)
      .toFixed(2)
    this.setState({ cart, totalAmount })
  }
  submitOrder = (e) => {
    let { Phone, Consignee, Remark, Address } = e.detail.value
    if (!Phone || !Consignee || !Address) {
      Taro.showToast({ title: '请填写完整收货信息', icon: 'none' })
      return
    }
    let { cart, totalAmount } = this.state
    let order = {
      Phone,
      Consignee,
      Address,
      Remark,
      Products: cart.map((i) => {
        return {
          SkuId: i.SkuId,
          Count: i.Count,
          Remark: i.Remark,
          ProductId: i.ProductId
        }
      })
    }
    if (!this.state.isPosting) {
      this.setState({ isPosting: true }, () => this.doSubmit(order))
    }
  }
  doSubmit(order) {
    Taro.showLoading({ title: '提交中' })
    request(createOrderUrl, order)
      .then((rsp) => {
        this.setState({ isPosting: false })
        Taro.hideLoading()
        if (rsp.Code == 0) {
          Taro.showToast({ title: '提交成功', icon: 'none' })
          Taro.removeStorageSync('shop_cart')
          let payment = {
            ...rsp.Data,
            success: (res) => {
              console.log('res :>> ', res)
              Taro.showToast({ title: '支付成功', icon: 'success' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/eshop/orders' })
              }, 500)
            },
            fail: (err) => {
              console.log('err :>> ', err)
              Taro.showToast({ title: '支付失败', icon: 'none' })
              setTimeout(() => {
                Taro.redirectTo({ url: '/pages/eshop/orders' })
              }, 500)
            }
          }
          Taro.requestPayment(payment)
        } else {
          Taro.showToast({ title: rsp.Msg, icon: 'none' })
        }
      })
      .catch((err) => {
        this.setState({ isPosting: false })

        Taro.hideLoading()
        Taro.showToast({ title: '网络异常', icon: 'none' })
      })
  }
  render() {
    let { cart, totalAmount } = this.state
    return (
      <View className='index-EshopCheckout'>
        <CustomBar showHome isBack title='提交订单' />
        <Form onSubmit={this.submitOrder}>
          <View className='cu-bar  bg-white margin-top-sm shadow margin-lr-sm animation-slide-left'>
            <View className='action'> 商品信息</View>
            <View className='action'>
              <Text className='text-red price'>{totalAmount}</Text>
            </View>
          </View>
          <View className='cu-list menu-avatar margin-lr-sm  animation-slide-left'>
            {cart.map((item, index) => {
              return (
                <View
                  className='cu-item solid-bottom '
                  style={{ height: '100px' }}
                  key={item.SkuId}
                >
                  <View
                    className='cu-avatar round lg'
                    style={{ backgroundImage: `url(${imgUrl + item.Img[0]})]})` }}
                  ></View>
                  <View className='content'>
                    <View className='text-grey text-cut'>{item.Name}</View>
                    <View className='text-grey  text-cut'>
                      {item.SkuName} <Text className='text-red price'>{item.Price}</Text>{' '}
                    </View>
                    <View className='text-grey text-sm'>{item.Remark}</View>
                  </View>
                  <View
                    style={{ width: '110px' }}
                    className='flex flex-direction justify-between align-center padding-lr-sm'
                  >
                    <View className='flex'>
                      <Text
                        className='cu-tag padding-lr-sm'
                        onClick={this.reduceCount.bind(this, item)}
                      >
                        -
                      </Text>
                      <Input className='text-center' value={item.Count} type='number' />
                      <Text
                        className=' cu-tag padding-lr-sm'
                        onClick={this.addCount.bind(this, item)}
                      >
                        +
                      </Text>
                    </View>
                    <Text
                      onClick={this.removeItem.bind(this, item)}
                      className='margin-top cuIcon-delete text-grey'
                    >
                      移除
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
          <View className='cu-bar  bg-white margin-top-sm shadow margin-lr-sm  animation-slide-right'>
            <View className='action'> 收货信息</View>
          </View>
          <View className='margin-lr-sm animation-slide-right'>
            <View className='cu-form-group'>
              <Text className='text-red text-xxl'>*</Text>
              <Text class='cuIcon-profilefill text-grey margin-right-sm'></Text>
              <Input name='Consignee' placeholder='收货人' />
            </View>
            <View className='cu-form-group'>
              <Text className='text-red text-xxl'>*</Text>
              <Text class='cuIcon-dianhua text-grey  margin-right-sm'></Text>
              <Input name='Phone' placeholder='手机号码' />
            </View>
            <View className='cu-form-group'>
              <Text className='text-red text-xxl'>*</Text>
              <Text class='cuIcon-locationfill text-grey  margin-right-sm'></Text>
              <Input name='Address' placeholder='收货地址' />
            </View>
            <View className='cu-form-group'>
              <Text class='cuIcon-edit text-grey  margin-right-sm'></Text>
              <Input name='Remark' placeholder='订单备注' />
            </View>
          </View>
          <View className='cu-bar foot bg-white  border shop'>
            <Button formType='submit' className='cu-btn flex-sub padding-xl  bg-cyan'>
              提交订单
            </Button>
          </View>
        </Form>
      </View>
    )
  }
}
