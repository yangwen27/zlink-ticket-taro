import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import {
  Text,
  View,
  Image,
  ScrollView,
  Swiper,
  SwiperItem,
  Navigator,
  Form,
  Input,
  RadioGroup,
  Radio,
  Button,
} from '@tarojs/components'
import React, { Component} from 'react'
import Taro,{ getCurrentInstance, showToast} from '@tarojs/taro'
import { request } from '@utils/request'
import { gategoriesUrl, productsUrl, fileUrl } from '@utils/apis'
import config from '@/settings'
import './index.scss'
import NumberInput from '@components/zlink/numberInpit'
import RemarkInput from '@components/zlink/remarkInput'

export default  class ShopIndex  extends Component {
   constructor(args) {
       super(args);
       this.state = {
         categories: [],
         onSlider: [],
         products: [],
         selectProduct:null,
         cartCount: 0,
       }
   }
  componentDidMount() {
    this.getCats()
    this.getSliderProduct()
    this.getByCat()
  }
  componentDidShow() {
    //显示购物车的商品数量
    let cart = Taro.getStorageSync('shop_cart') || []
    let cartCount = 0
    cart.forEach((item) => {
      cartCount += item.Count
    })
    this.setState({ selectProduct: null, cartCount: cartCount })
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
      title: config.AppName,
      path: this.getShareUrl()
    }
    return shareObj
  }
  onShareTimeline() {
    return {
      title: config.AppName,
      path: this.getShareUrl()
    }
  }
   getCats(){
     request(gategoriesUrl).then((res) => {
      if(res.Code == 0){
        this.setState({ categories: [{ ID:null, Name: '全部' },...res.Data], curCat: { ID: null, Name: '全部' } })
      }else{
        showToast({title:res.Msg,icon:'none'})
      }
     })
   }
   getSliderProduct(){
    request(productsUrl, { OnSlider :true}).then((res) => {
      if (res.Code == 0) {
        this.setState({ onSlider: res.Data })
      } else {
        showToast({ title: res.Msg, icon: 'none' })
      }
    })
   }
   getByCat(){
    request(productsUrl, { CatId: this.state.curCat?.ID, Limit: 10000 }).then((res) => {
      if (res.Code == 0) {
        let cc = res.Data.map((item) =>{
          let minPrice=item.Skus?.map((sku)=>sku.Price).sort((a,b)=>a-b)[0]
          return {...item,MinPrice:minPrice}
        })
        this.setState({ products: cc })
      } else {
        showToast({ title: res.Msg, icon: 'none' })
      }
    })
   }
  hideForm = (e) => {
    e.stopPropagation()
    this.setState({ selectProduct: null })
  }
  addToCart=(e)=>{
    let {selectProduct}=this.state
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
    let sku = selectProduct?.Skus.find((item) => item.ID == skuId)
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
        ProductId: selectProduct.ID,
        CatName: selectProduct.CatName,
        ShopName: selectProduct.ShopName,
        Price: sku.Price,
        SkuName: sku.Name,
        Name: selectProduct.Name,
        Img: selectProduct.ImageIds,
        Title: selectProduct.Title,
        OrderRemarkList: selectProduct.OrderRemarkList
      })
    }
    Taro.setStorageSync('shop_cart', cart)
    showToast({ title: '添加成功', icon: 'success' })
    //显示购物车的商品数量
    let cartCount=0
    cart.forEach((item) => { cartCount += item.Count })

    this.setState({ selectProduct: null, cartCount: cartCount })
  }
   render(){
    let { categories, curCat, onSlider, products, selectProduct,cartCount } = this.state
     return (
       <View className='index-ShopIndex' style={{ height: '100vh' }}>
         <CustomBar title='特产商城' />
         <Swiper
           className='card-swiper round-dot'
           indicatorDots
           circular
           autoplay
           interval={5000}
           duration={500}
         >
           {onSlider.map((item, index) => (
             <SwiperItem key={item.ID}>
               <View className='swiper-item'>
                 <Image src={fileUrl + item.ImageIds[0]} mode='aspectFill' />
               </View>
             </SwiperItem>
           ))}
         </Swiper>
         <View className='VerticalBox'>
           <ScrollView className='VerticalNav nav' scrollY scrollWithAnimation>
             {categories.map((item, index) => {
               return (
                 <View
                   className={`cu-item ${curCat.ID == item.ID ? 'text-green cur' : ''} text-cut`}
                   key={item.ID}
                   onClick={() => {
                     this.setState({ curCat: item }, this.getByCat)
                   }}
                 >
                   {item.Name}
                 </View>
               )
             })}
           </ScrollView>
           <ScrollView className='VerticalMain cu-card case padding' scrollY>
             {products.length == 0 && <Empty title='暂无商品' />}
             {products.map((item, index) => {
               return (
                 <View className='cu-item bg-white margin-top' key={item.ID}>
                   <Navigator
                     hoverClass='none'
                     url={`/pages/eshop/product?id=${item.ID}`}
                     className='image '
                   >
                     <Image src={fileUrl + item.ImageIds[0]} mode='widthFix' />
                     <View className='cu-bar text-cur bg-shadeBottom'>{item.Name}</View>
                   </Navigator>

                   <View className='cu-bar'>
                     <View className='action'>
                       <Text className='price text-red'>{item.MinPrice}</Text>
                     </View>

                     <View
                       className='action'
                       onClick={() => this.setState({ selectProduct: item })}
                     >
                       <Text className='cuIcon-cart'></Text>加购
                     </View>
                   </View>
                 </View>
               )
             })}
           </ScrollView>
         </View>
         <View
           className={`cu-modal  bottom-modal ${selectProduct ? 'show' : ''}}`}
           onClick={this.hideForm}
         >
           <Form
             onSubmit={this.addToCart}
             className='cu-dialog'
             onClick={(e) => e.stopPropagation()}
           >
             <View className='cu-bar bg-white justify-end'>
               <View className='action flex-sub'>{selectProduct?.Name || '商品'}</View>
               <View className='action' onClick={this.hideForm}>
                 <Text className='cuIcon-close text-red'></Text>
               </View>
             </View>
             <View className='padding'>
               <View>由{selectProduct?.ShopName}提供</View>
               <View className='cu-form-group margin-top'>
                 <View className='title'>数量</View>
                 <NumberInput className='flex-sub' name='Count' />
               </View>
               <View className='cu-form-group'>
                 <View className='title'>备注</View>
                 <RemarkInput
                   className='flex-sub text-left'
                   name='Remark'
                   remarks={selectProduct?.OrderRemarkList}
                 />
               </View>
               <View className='cu-form-group'>
                 <View className='title'>规格</View>
                 <RadioGroup className='cu-radioGroup flex flex-wrap justify-between' name='SkuId'>
                   {selectProduct?.Skus?.map((item, index) => (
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
         {cartCount > 0 && (
           <View
             className='animation-fade'
             style={{ position: 'fixed', bottom: '60px', left: '10px' }}
           >
             <Navigator
               hoverClass='none'
               url='/pages/eshop/checkout'
               style={{
                 width: '48px',
                 height: '48px'
               }}
               className='cu-btn round padding text-xxl bg-red'
             >
               <View className='cuIcon-cart text-white'></View>
               <View className='cu-tag badge bg-orange text-orange'>{cartCount}</View>
             </Navigator>
           </View>
         )}
       </View>
     )
   }
}