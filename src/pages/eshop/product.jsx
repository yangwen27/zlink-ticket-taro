import CustomBar from '@components/CustomBar'
import Loading from '@components/Loading'
import PageFooter from '@components/pageFooter'
import {
  RichText,
  View,
  Image,
  Swiper,
  SwiperItem,
  Text,
  Button,
  RadioGroup,
  Radio,
  ScrollView,
  Navigator,
  Form
} from '@tarojs/components'
import React, { Component } from 'react'
import Taro, { getCurrentInstance, showToast } from '@tarojs/taro'
import { request } from '@utils/request'
import config from '@/settings'
import { productInfoUrl, productsUrl, imgUrl } from '@utils/apis'
import NumberInput from '@components/zlink/numberInpit'
import RemarkInput from '@components/zlink/remarkInput'
export default class Product extends Component {
  constructor(args) {
    super(args)
    this.state = {
      product: {},
      MinPrice: 0,
      MaxPrice: 0,
      showCart: false,
      cartCount: 0
    }
  }
  componentDidShow() {
    this.getProduct()
        //显示购物车的商品数量
    let cart = Taro.getStorageSync('shop_cart') || []
    let cartCount = 0
    cart.forEach((item) => {
      cartCount += item.Count
    })
    this.setState({cartCount: cartCount })
  }
  onPullDownRefresh() {
    this.getProduct()
  }
  getProduct() {
    const { id } = getCurrentInstance().router.params
    request(productInfoUrl + id).then((res) => {
      console.log(res)
      if (res.Code === 0) {
        this.setState({
          product: res.Data,
          MinPrice: res.Data.Skus?.map((sku) => sku.Price).sort((a, b) => a - b)[0],
          MaxPrice: res.Data.Skus?.map((sku) => sku.Price).sort((a, b) => b - a)[0]
        })
      } else {
        showToast({
          title: res.Msg,
          icon: 'none'
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      }
    })
  }
  addToCart=(e)=>{
    let { product } = this.state
    let {Count,Remark,SkuId}=e.detail.value
    let count=parseInt(Count)
    if (!Count || count<=0) {
      showToast({ title: '请输入数量', icon: 'none' })
      return
    }
    let skuId=parseInt(SkuId)
    if (!SkuId||skuId<=0) {
      showToast({ title: '请选择规格', icon: 'none' })
      return
    }
    let sku = product?.Skus.find((item) => item.ID == skuId)
    if (!sku) {
      showToast({ title: '请选择规格', icon: 'none' })
      return
    }
    if (sku?.Stock<Count&&sku?.Stock!=-1) {
      showToast({ title: '库存不足', icon: 'none' })
      return
    }
    //用Taro.storeage存
    let cart = Taro.getStorageSync('shop_cart') || []
    let cartItem = cart.find((item) => item.SkuId == skuId)
    if (cartItem) {
      cartItem.Count += count
    }else{
      cart.push({
        SkuId: skuId,
        Count: count,
        Remark: Remark || '',
        ProductId: product.ID,
        CatName: product.CatName,
        ShopName: product.ShopName,
        Price: sku.Price,
        SkuName: sku.Name,
        Name: product.Name,
        Img: product.ImageIds,
        Title: product.Title,
        OrderRemarkList: product.OrderRemarkList
      })
    }
    Taro.setStorageSync('shop_cart', cart)
    showToast({ title: '添加成功', icon: 'success' })
    //显示购物车的商品数量
    let cartCount=0
    cart.forEach((item) => { cartCount += item.Count })

    this.setState({ showCart: false, cartCount: cartCount })
  }
    hideForm = (e) => {
    e.stopPropagation()
    this.setState({ selectProduct: null })
  }
  getShareUrl() {
    let router = getCurrentInstance().router
    let params = []
    console.log('router.params :>> ', router.params);
    // eslint-disable-next-line no-unused-vars
    for (let key in router.params) {
      if (key != 'fromuser') params.push(`${key}=${router.params[key]}`)
    }
    if (this.props.info) {
      params.push('fromuser=' + this.props.info.ITCode)
    } else if (router.params.fromuser) {
      params.push('fromuser=' + router.params.fromuser)
    }
    console.log('rparams:>> ', params)
    return `${router.path}?${params.join('&')}`
  }
  onShareAppMessage() {
    let shareObj = {
      title: this.state.product?.Name || config.AppName,
      path: this.getShareUrl()
    }
    return shareObj
  }
  onShareTimeline() {
    return {
      title: this.state.product?.Name || config.AppName,
      path: this.getShareUrl()
    }
  }
  render() {
    const { product, MinPrice, maxPrice, showCart, cartCount } = this.state
    return (
      <View className='index-Product'>
        <CustomBar showHome isBack title='商品详情' />
        <Swiper className='screen-swiper' circular autoplay interval={5000} duration={500}>
          {product?.ImageIds &&
            product.ImageIds.map((item, index) => {
              return (
                <SwiperItem key={index}>
                  <Image src={imgUrl + item} mode='aspectFill' />
                </SwiperItem>
              )
            })}
        </Swiper>
        <View className=''>
          <View className='cu-bar  bg-white'>
            <View className='action'>
              {product?.Name}
              <Text className='text-sm text-gray'>{product?.Title}</Text>
            </View>
          </View>
          <View className='cu-list  bg-white padding-lr'>
            {product?.Skus?.map((item, index) => {
              return (
                <View className='cu-item margin-bottom-sm solid-top padding-sm'>
                  <View className='content flex justify-start'>
                    <Text> {item.Name}</Text>
                    <Text className='text-red price padding-lr'>{item?.Price}</Text>
                    <Text className='text-grey text-sm  padding-lr flex-sub text-right'>
                      库存:{item.Stock == -1 ? '无限' : item.Stock}
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
        </View>
        <View className='cu-bar bg-white solid-bottom margin-top-sm'>
          <View className='action'>
            <Text className='text-sm'>商品详情</Text>
          </View>
        </View>
        <View className='bg-white padding padding-bottom-xl'>
          <View className='content '>
            <RichText nodes={product?.Content} />
          </View>
        </View>
        <View className='padding-bottom-xl margin-xl'></View>
        <View className='padding-bottom-xl margin-xl'></View>

        <View className='cu-bar foot bg-white  border shop justify-around'>
          <Button className='padding-lr cu-btn bg-white' openType='share'>
            <Text className='cuIcon-share text-green '></Text>分享
          </Button>
          <Navigator
            hoverClass='none'
            url='/pages/eshop/checkout'
            style={{ position: 'relative' }}
            className='action'
          >
            <View className='cuIcon-cart'></View>
            <View className='cu-tag badge'>{cartCount}</View>
            购物车
          </Navigator>
          <View className='btn-group'>
            {product && product.Stock == 0 && (
              <Button className='cu-btn bg-red round shadow-blur'>卖光了</Button>
            )}
            {product && product.Stock != 0 && (
              <Button
                className='cu-btn bg-red round shadow-blur'
                onClick={() => {
                  this.setState({ showCart: true })
                }}
              >
                加入购物车
              </Button>
            )}
          </View>
        </View>

        <View
          className={`cu-modal  bottom-modal ${showCart ? 'show' : ''}}`}
          onClick={this.hideForm}
        >
          <Form
            onSubmit={this.addToCart}
            className='cu-dialog'
            onClick={(e) => e.stopPropagation()}
          >
            <View className='cu-bar bg-white justify-end'>
              <View className='action flex-sub'>{product?.Name || '商品'}</View>
              <View className='action' onClick={this.hideForm}>
                <Text className='cuIcon-close text-red'></Text>
              </View>
            </View>
            <View className='padding'>
              <View>由{product?.ShopName}提供</View>
              <View className='cu-form-group margin-top'>
                <View className='title'>数量</View>
                <NumberInput className='flex-sub' name='Count' />
              </View>
              <View className='cu-form-group'>
                <View className='title'>备注</View>
                <RemarkInput
                  className='flex-sub text-left'
                  name='Remark'
                  remarks={product?.OrderRemarkList}
                />
              </View>
              <View className='cu-form-group'>
                <View className='title'>规格</View>
                <RadioGroup className='cu-radioGroup flex flex-wrap justify-between' name='SkuId'>
                  {product?.Skus?.map((item, index) => (
                    <Radio className='cu-radio' checked={index == 0} key={item.ID} value={item.ID}>
                      {item.Name}
                      <Text className='price'>{item.Price}</Text>
                    </Radio>
                  ))}
                </RadioGroup>
              </View>
            </View>
            <View className='cmd-btn flex '>
              <Button
                onClick={this.hideForm}
                formType='reset'
                className='cu-btn flex-sub padding-xl bg-orange'
              >
                取消
              </Button>
              <Button formType='submit' className='cu-btn flex-sub padding-xl  bg-cyan'>
                加入购物车
              </Button>
            </View>
          </Form>
        </View>
      </View>
    )
  }
}
