import { dispatchInfo } from '@actions/MemberInfo'
import { dispatchAdd, dispatchQuickBuy } from '@actions/TicketCart'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import TicketAction from '@components/tickets/ticketaction'
import UserInfo from '@components/WxUserInfo'
import {
  Block, Button, Canvas, Image, Navigator, RichText, Swiper, SwiperItem, Text, View
} from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import { createQrCode, fileUrl, imgUrl, ticketInfoUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'
import { connect } from 'react-redux'
import './info.scss'

@connect(
  (state) => {
    return { ticketCart: state.TicketCart.ticketCart, info: state.MemberInfo.info }
  },
  { dispatchAdd, dispatchQuickBuy, dispatchInfo }
)
export default class QuickBuy extends Component {
  constructor(props) {
    super(props)
    this.state = {
      show2Top: false,
    }
  }
  componentDidMount() {
    let params = getCurrentInstance().router.params
    if (params.id) {
      this.loadData()
    } else {
      Taro.showToast({ title: '无效门票', icon: 'none' })
    }
      if (params.fromuser) {
        Taro.setStorageSync('fromuser', params.fromuser)
      }
    setTimeout(() => {
      this.props.dispatchInfo()
    }, 800)
    Taro.setNavigationBarTitle({ title: '门票详情' })

  }
  onPullDownRefresh() {
    this.loadData()
  }
  getShareUrl() {
    let router = getCurrentInstance().router
    let params = []
     console.log('router.params :>> ', router.params)
    for (var key in router.params) {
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
  loadData() {
   Taro.showLoading({ title: '...' })
    let router = getCurrentInstance().router
    request(ticketInfoUrl + router.params.id).then((rsp) => {
     Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({ item: rsp.Data })
      } else {
        Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  stopPropagation(e) {
    e.stopPropagation()
  }
  showPreView = (index, e) => {
    e.stopPropagation()
    let urls = this.state.item.ImageIds.map((x) => fileUrl + x)
    Taro.previewImage({
      urls,
      current: urls[index]
    })
  }
  onShareAppMessage() {
    return {
      title: this.state.item.Name,
      path: this.getShareUrl()
    }
  }
  onShareTimeline() {
    return {
      title: this.state.item.Name,
      path: this.getShareUrl()
    }
  }
  navigateMap = () => {
    Taro.openLocation({
      latitude: this.state.item.Latitude,
      longitude: this.state.item.Longitude,
      name: `${this.state.item.Name} 票价${this.state.item.Price}`,
      scale: 18
    })
  }
  callPhone = () => {
    Taro.makePhoneCall({
      phoneNumber: this.state.item.Phone
    })
  }
  makeAd = (userInfo) => {
    //获取头像，昵称这些
    console.log('this.state.item.AdImgId :>> ',  fileUrl + (this.state.item.AdImgId || this.state.item.ImageIds[0]));
    let AdimgUrl = fileUrl + (this.state.item.AdImgId || this.state.item.ImageIds[0])
    Taro.showLoading({ title: '海报绘制中' })
    let bg = new Promise((resolve) => {
      Taro.getImageInfo({
        src: AdimgUrl,
        success: function(res) {
          resolve(res)
        },
        fail: function(res) {
          console.log('error :>> ', res)
          Taro.showToast({ title: '下载图片失败', icon: 'none' })
        }
      })
    })
    let qr = new Promise((resolve) => {
      Taro.getImageInfo({
        src: createQrCode + this.getShareUrl(),
        success: function(res) {
          resolve(res)
        },
        fail: function(res) {
          console.log('error :>> ', res)
          Taro.showToast({ title: '获取二维码失败', icon: 'none' })
        }
      })
    })
    let uHeader = new Promise((resolve) => {
      if(userInfo.avatarUrl){
        Taro.getImageInfo({
          src: userInfo.avatarUrl,
          success: function(res) {
            resolve(res)
          },
          fail: function(res) {
            console.log('error :>> ', res)
            Taro.showToast({ title: '下载头像失败', icon: 'none' })
          }
        })
      }else{
          resolve({path:''})
      }
      
    })
    let _this = this
    Promise.all([bg, qr, uHeader]).then((result) => {
      const ctx = Taro.createCanvasContext('adCanvas')
      console.log('ctx :>> ', ctx)
      ctx.setFillStyle('#ffffff')
      ctx.fillRect(0, 0, 600, 800)
      let rate = result[0].width / result[0].height
      ctx.drawImage(
        result[0].path,
        0,
        0,
        result[0].width,
        result[0].height,
        0,
        0,
        600,
        (800 / result[0].width) * result[0].height * rate
      )
      ctx.drawImage(result[1].path, 480, 640, 120, 120)
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(0, 20)
      ctx.lineTo(300, 20)
      ctx.arc(270, 50, 30, (Math.PI * 3) / 2, Math.PI / 2)
      ctx.lineTo(300, 80)
      ctx.lineTo(0, 80)
      ctx.lineTo(0, 20)
      ctx.closePath()
      ctx.setFillStyle('rgba(0,0,0,.5)')
      ctx.fill()
      ctx.restore()
      ctx.save()
      //画头像
      ctx.setStrokeStyle('rgba(255,255,255,.5)') //设置线条颜色，如果不设置默认是黑色，头像四周会出现黑边框

      ctx.beginPath()
      ctx.arc(50, 50, 25, 0, 2 * Math.PI)
      ctx.stroke()
      //画完之后执行clip()方法，否则不会出现圆形效果
      ctx.clip()
      ctx.drawImage(result[2].path, 25, 25, 50, 50)
      ctx.restore()
      ctx.setFillStyle('#ffffff')
      ctx.setFontSize(16)
      ctx.fillText(`${userInfo.nickName||''}分享好东西给你`, 80, 45)
      ctx.fillText(`${this.state.item.Name}`, 80, 65)
      ctx.setFontSize(20)
      ctx.fillRect(480, 760, 120, 40)
      ctx.setFillStyle('#666666')
      ctx.fillText('长按查看', 490, 785)
      ctx.setFontSize(30)
      ctx.setFillStyle('#333333')
      ctx.draw(false, (rsp) => {
        console.log('rsp :>> ', rsp)
        Taro.hideLoading()
        Taro.canvasToTempFilePath({
          canvasId: 'adCanvas',
          success: function(res) {
            _this.setState({ adImg: res.tempFilePath, showAdBock: true })
          },
          fail: function() {},
          complete: function() {}
        })
      })
    })
  }
  saveAdImg = () => {
    Taro.saveImageToPhotosAlbum({
      filePath: this.state.adImg,
      success: (res) => {
        console.log('res :>> ', res)
        Taro.showToast({ title: '图片保存成,快去分享吧!', icon: 'none' })
      },
      fail: (err) => {
        console.log(err)
        if (err.errMsg === 'saveImageToPhotosAlbum:fail auth deny') {
          Taro.showToast({ title: '请授权保存图片', icon: 'none' })
          Taro.openSetting({
            success: (settings) => {
              console.log('object :>> ', settings)
              if (settings.authSetting['scope.writePhotosAlbum']) {
                this.saveAdImg()
              } else {
                Taro.showToast({ title: '获取权限失败,无法保存图片', icon: 'none' })
              }
            }
          })
        }
      }
    })
  }
  hideAdBock = (e) => {
    e.stopPropagation()
    this.setState({ showAdBock: false })
  }
  showCommissionDialog = (e) => {
    e.stopPropagation()
    this.setState({ isCommissionDialog: true })
  }
  hideCommissionDialog = (e) => {
    e.stopPropagation()
    this.setState({ isCommissionDialog: false })
  }
  render() {
    let {
      item,
      show2Top,
      adImg,
      showAdBock,
      isCommissionDialog
    } = this.state
    return (
      <Block>
        <CustomBar isBack showHome title='门票详情'></CustomBar>
        {item == null && <Empty title='门票没找到' />}
        {item && (
          <View>
            <Swiper
              className='screen-swiper padgin-bottom round-dot index-screen-swiper'
              indicatorActiveColor='#0081ff'
              indicatorColor='#8799a3'
              indicatorDots
              circular
              autoplay>
              {item.ImageIds.map((v, index) => (
                <SwiperItem key={v} onClick={this.showPreView.bind(this, index)}>
                  <Image src={imgUrl + v} mode='aspectFill' />
                </SwiperItem>
              ))}
            </Swiper>
            <View className='shadow bg-white'>
              <View className='padding solid-bottom shadow'>
                <View className='text-bold text-xl text-cut'>{item.Name}</View>
                <View className='flex align-center'>
                  <View>
                    售价:
                    <Text style={{ textDecoration: 'line-through' }} className='price '>
                      {item.PriceOrigin}
                    </Text>
                    <Text className='price text-red text-xl text-bold'>{item.Price}</Text>
                  </View>
                  {/* {item.Commission > 0 && (
                    <View className='padding-lr text-grey ' onClick={this.showCommissionDialog}>
                      返佣:<Text className='price'>{item.Commission}</Text>
                      <Text className='cuIcon-question'></Text>
                    </View>
                  )} */}
                </View>
                {item.Stock != -1 && (
                  <View>
                    库存: <Text className=' '>{item.Stock}</Text>
                  </View>
                )}
                <View>
                  <View className='cu-tag bg-orange round'>
                    {item.CanRefound ? '可退票' : '不可退票'}
                  </View>
                  {/* <View className='cu-tag bg-olive round'>
                    {item.CheckPlayDate ? '限制使用日' : '不限使用日期'}
                  </View> */}
                </View>
              </View>
              <View>
                {item && item.Address && (
                  <View className='flex align-center padding-lr padding-top-sm'>
                    <View style={{ flex: 1 }} className='text-cut'>
                      <Text className='cuIcon-location text-green'></Text>
                      {item.Address}
                    </View>
                    <Button onClick={this.navigateMap} className='cu-btn bg-white text-green round'>
                      <Text className='cuIcon-locationfill'></Text>导航
                    </Button>
                  </View>
                )}
                {item && item.Phone && (
                  <View className='flex align-center padding-lr padding-tb-sm'>
                    <View style={{ flex: 1 }}>
                      <Text className='cuIcon-phone text-green'></Text>
                      {item.Phone}
                    </View>
                    <Button onClick={this.callPhone} className='bg-white cu-btn text-green round'>
                      <Text className='cuIcon-phone'></Text>电话
                    </Button>
                  </View>
                )}
              </View>
              <View className='solid-top padding '>
                <View className='text-bold text-cut'>门票说明</View>
                <View>
                  <Text>{item.Memo}如有疑问请与客服联系</Text>
                </View>
              </View>
            </View>
            <View className='padding bg-white solid-top'>
              <View className='cuIcon-title text-bold padding-tb'>图文介绍</View>
              <RichText nodes={item.Intro}></RichText>
            </View>
          </View>
        )}
        <PageFooter />
        {show2Top && <GoTop />}
        <View className='cu-bar foot bg-white tabbar border shop'>
          {process.env.TARO_ENV != 'h5' && (
            <Button className='action bg-white' openType='contact'>
              <View className='cuIcon-service text-green'></View>客服
            </Button>
          )}

          {process.env.TARO_ENV != 'h5' && (
            <UserInfo
              btnClass='action cu-btn bg-white text-green sharebtn'
              textIcon=''
              text=''
              onData={this.makeAd}>
              <View className='cuIcon-link text-green'></View>海报
            </UserInfo>
          )}
          <Navigator hoverClass='none' url='/pages/ticket/checkout' className='action'>
            <View className='cuIcon-cart'></View>
            <View className='cu-tag badge'>{this.props.ticketCart.length}</View>
            购物车
          </Navigator>
          <View className='btn-group'>
            {item && item.Stock == 0 && (
              <Button className='cu-btn bg-red round shadow-blur'>卖光了</Button>
            )}
            {item && item.Stock != 0 && (
              <TicketAction
                item={item}
                addCartClass='cu-btn bg-red shadow-blur round '
                buyClass='cu-btn bg-green margin-left round shadow-blur '
              />
            )}
          </View>
        </View>
        <Canvas
          canvasId='adCanvas'
          style={{ width: '600px', height: '800px', position: 'fixed', top: '-10000px' }}></Canvas>
        <View className={`cu-modal ${showAdBock ? 'show' : ''}`} onClick={this.hideAdBock}>
          <View className='cu-dialog' onClick={(e) => e.stopPropagation()}>
            <View className='cu-bar bg-gray justify-end solid-bottom'>
              <View style={{ flex: 1 }} className='text-left padding-left'>
                保存图片发布朋友圈吧！
              </View>
              <View className='action' onClick={this.hideAdBock}>
                <Text className='cuIcon-close text-red'></Text>
              </View>
            </View>
            <Image className='margin-top-sm' src={adImg} mode='widthFix' />
            <View className='cu-bar bg-green'>
              <View className='action margin-0 flex-sub solid-left' onClick={this.saveAdImg}>
                保存到相册
              </View>
            </View>
          </View>
        </View>
        <View
          className={`cu-modal ${isCommissionDialog && 'show'}`}
          onClick={this.hideCommissionDialog}>
          <View className='cu-dialog' onClick={(e) => e.stopPropagation()}>
            <View className='cu-bar bg-white justify-end'>
              <View className='content text-cyan'>佣金说明</View>
              <View className='action' onClick={this.hideCommissionDialog}>
                <Text className='cuIcon-close text-red'></Text>
              </View>
            </View>
            <View className='padding-xl text-left'>
              <View>1、将小程序分享给您的朋友，当您的朋友通过成功下单后就可以获得佣金</View>
              <View>2、只要您的朋友是通过您的分享注册成为会员的，今后他的订单您都可以得到佣金</View>
              <View>3、如果您的朋友已经通过其他渠道注册成为会员，那您将无法得到佣金</View>
            </View>
          </View>
        </View>
      </Block>
    )
  }
}
