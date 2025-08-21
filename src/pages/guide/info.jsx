import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import {
  RichText,
  View,
  Text,
  Button,
  Canvas,
  Image,
  Swiper,
  SwiperItem,
  Navigator,
  Video
} from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import React, { Component } from 'react'
import { guideInfoUrl as contentInfoUrl, fileUrl, createQrCode } from '@utils/apis'
import { request } from '@utils/request'
import { drawText } from '@utils/util'
import UserInfo from '@components/WxUserInfo'
import PageFooter from '@components/pageFooter'
import './info.scss'

export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      info: null,
      show2Top: false
    }
  }
  componentDidMount(){
  this.loadData()
   Taro.setNavigationBarTitle({ title: '语音导览' })
  }
  componentWillUnmount() {
    if (this.player) {
      this.player.stop()
      this.player.destroy()
      this.player = null
    }
  }
  componentDidHide() {
    console.log('componentDidHide :>> ')
    if (this.player) {
      this.player.stop()
    }
  }
  onPullDownRefresh() {
    this.loadData()
  }
  loadData() {
    let params = getCurrentInstance().router.params
    if (params.id) {
      Taro.showLoading({ title: '...' })
      request(contentInfoUrl + params.id).then((rsp) => {
       Taro.hideLoading()
        if (rsp.Code == 0) {
          this.setState({ info: rsp.Data })
          this.play()
        } else {
          Taro.showToast({ title: rsp.Msg || '获取失败', icon: 'none' })
        }
      }).catch(()=>Taro.hideLoading())
    } else {
      Taro.showToast({ title: '无效操作', icon: 'none' })
      setTimeout(() => {
        Taro.navigateBack({
          delta: 1,
          fail: () => {
            Taro.switchTab({ url: '/pages/index/index' })
          }
        })
      }, 1000)
    }
  }

  play() {
    if (!this.state.info.IsVideo) {
       if (!this.player) {
         this.player = Taro.createInnerAudioContext()
         this.player.onPlay(() => this.setState({ isPlaying: true }))
         this.player.onStop(() => this.setState({ isPlaying: false }))
         this.player.onError(() => this.setState({ isPlaying: false }))
         this.player.onPause(() => this.setState({ isPlaying: false }))
         this.player.onEnded(() => this.setState({ isPlaying: false }))
       }
      this.player.src = fileUrl + this.state.info.FileId
      this.player.play()
    }
  }
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  getShareUrl() {
    let router = getCurrentInstance().router
    let params = []
    // eslint-disable-next-line no-unused-vars
    for (let key in router.params) {
      if (key != 'fromuser') params.push(`${key}=${router.params[key]}`)
    }
    if (this.props.info) {
      params.push('fromuser=' + this.props.info.ITCode)
    } else if (router.params.fromuser) {
      params.push('fromuser=' + router.params.fromuser)
    }
    return `${router.path}?${params.join('&')}`
  }
  navigateMap = () => {
    Taro.openLocation({
      latitude: this.state.info.Latitude,
      longitude: this.state.info.Longitude,
      name: `${this.state.info.Title}#${this.state.info.Address} `,
      scale: 18
    })
  }
  callPhone = () => {
    Taro.makePhoneCall({
      phoneNumber: this.state.info.Phone
    })
  }
  onShareAppMessage() {
    let info = this.state.info
    let shareObj = {
      title: info.Title,
      path: this.getShareUrl()
    }
    return shareObj
  }
  onShareTimeline() {
    return {
      title: this.state.info.Title,
      path: this.getShareUrl()
    }
  }
  makeAd = (userInfo) => {
    //获取头像，昵称这些
    Taro.showLoading({ title: '海报绘制中' })
    let bg = new Promise((resolve) => {
      Taro.getImageInfo({
        src: fileUrl + this.state.info.PictureId,
        success: function (res) {
          resolve(res)
        },
        fail: function (res) {
          console.log('error :>> ', res)
          Taro.showToast({ title: '下载图片失败', icon: 'none' })
        }
      })
    })
    let qr = new Promise((resolve) => {
      Taro.getImageInfo({
        src: createQrCode + this.getShareUrl(),
        success: function (res) {
          resolve(res)
        },
        fail: function (res) {
          console.log('error :>> ', res)
          Taro.showToast({ title: '获取二维码失败', icon: 'none' })
        }
      })
    })
    let uHeader = new Promise((resolve) => {
      if (userInfo.avatarUrl) {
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
      } else {
        resolve({ path: '' })
      }
      
    })
    let _this = this
    Promise.all([bg, qr, uHeader]).then((result) => {
      const ctx = Taro.createCanvasContext('adCanvas')
      console.log('ctx :>> ', ctx)
      ctx.setFillStyle('#ffffff')
      ctx.fillRect(0, 0, 600, 800)

      ctx.drawImage(result[0].path, 0, 0, result[0].width, result[0].height, 0, 0, 600, 600)
      ctx.drawImage(result[1].path, 480, 640, 100, 100)
      ctx.save()
      ctx.restore()
      ctx.setFontSize(20)
      ctx.setFillStyle('#666666')
      ctx.fillText('长按查看', 490, 780)
      ctx.setFontSize(30)
      ctx.setFillStyle('#333333')
      let heightNext = drawText(ctx, `${this.state.info.Title}`, 10, 650, 650, 480, 35)
      ctx.setFontSize(20)
      //heightNext = drawText(ctx, '这个景点不错', 10, heightNext + 35, heightNext + 35, 480, 20)
      console.log('heightNext :>> ', heightNext)
      ctx.setFillStyle('#cc3366')
      ctx.setFontSize(16)

      ctx.draw(false, (rsp) => {
        console.log('rsp :>> ', rsp)
        Taro.hideLoading()
        Taro.canvasToTempFilePath({
          canvasId: 'adCanvas',
          success: function (res) {
            _this.setState({ adImg: res.tempFilePath, showAdBock: true })
          },
          fail: function () {},
          complete: function () {}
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
                Taro.showToast({
                  title: '获取权限失败,无法保存图片',
                  icon: 'none'
                })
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
  stopPlay = () => {
    console.log('this :>>stopPlay')
    if (this.player) {
      this.player.stop()
      this.player.play()
    }
  }
  playpuse = () => {
    console.log('this :>>playpuse')
    if (this.player) {
      if (this.player.paused) {
        this.player.play()
      } else {
        this.player.pause()
      }
    }
  }

  render() {
    let { info,  show2Top, adImg, showAdBock, isPlaying } = this.state
    if (info == null) {
      return <View>加载中...</View>
    }
    return (
      <View>
        <CustomBar showHome isBack title={info == null ? '语音导览' : info.Title}></CustomBar>
        {info.IsVideo ? (
          <View style={{ position: 'relative', height: '240px' }}>
            <Video
              style={{ width: '100%', height: '240px' }}
              src={fileUrl + info.FileId}
              autoplay></Video>
          </View>
        ) : (
          <View className='bg-grey round flex padding-sm player text-xl'>
            <View onClick={this.playpuse}>
              <Text className={isPlaying ? 'cuIcon-stop' : 'cuIcon-playfill'}></Text>
            </View>
            <View onClick={this.stopPlay} className='margin-left '>
              <Text className='cuIcon-repeal'></Text>
            </View>
          </View>
        )}
        <View className='Comments padding-bottom solid-bottom'>
          {info.Tickets.length > 0 && (
            <View>
              <View className='action text-bold padding text-xl'>相关门票</View>
              <Swiper
                className='card-swiper round-dot'
                indicatorActiveColor='#0081ff'
                indicatorColor='#8799a3'
                indicatorDots
                circular
                autoplay>
                {info.Tickets.map((v) => (
                  <SwiperItem key={v.ID}>
                    <Navigator
                      style={{ position: 'relative' }}
                      url={`/pages/ticket/info?id=${v.ID}`}
                      hoverClass='none'
                      className='swiper-item'>
                      <Image src={fileUrl + v.ImageIds[0]} mode='aspectFill' />
                      <View
                        className='padding text-white text-bold text-cur'
                        style={{
                          position: 'absolute',
                          top: '6px',
                          left: 0,
                          right: 0
                        }}>
                        {v.Name}
                      </View>
                      <View
                        className='padding-sm text-black '
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'rgba(0,0,0,0.2)'
                        }}>
                        <View>
                          售价:
                          <Text style={{ textDecoration: 'line-through' }} className='price '>
                            {v.PriceOrigin}
                          </Text>
                          <Text className='price text-red text-xl text-bold'>{v.Price}</Text>
                        </View>
                      </View>
                      <View
                        className='padding-sm'
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0
                        }}>
                        <View className='cu-tag bg-red round'>立刻购买</View>
                      </View>
                    </Navigator>
                  </SwiperItem>
                ))}
              </Swiper>
            </View>
          )}
        </View>
        {process.env.TARO_ENV != 'h5' && (
          <Canvas
            canvasId='adCanvas'
            style={{
              width: '600px',
              height: '800px',
              position: 'fixed',
              top: '-10000px'
            }}></Canvas>
        )}
        {info == null ? (
          <Empty />
        ) : (
          <View className='cu-card article padding bg-white'>
            <RichText className=' bg-white' nodes={info.Intro}></RichText>

            <View>
              <View
                style={{ zIndex: 999, left: 0, right: 0 }}
                className='foot cu-bar bg-white flex'>
                <Button onClick={this.callPhone} className=' cu-btn text-green bg-white'>
                  <Text className='cuIcon-phone'>电话</Text>
                </Button>
                <Button onClick={this.navigateMap} className=' cu-btn text-green bg-white'>
                  <Text className='cuIcon-location'>导航</Text>
                </Button>
                {process.env.TARO_ENV != 'h5' && (
                  <UserInfo
                    btnClass='action  cu-btn bg-white text-green'
                    textIcon='cuIcon-link'
                    text='海报'
                    onData={this.makeAd}></UserInfo>
                )}
                {process.env.TARO_ENV != 'h5' && (
                  <Button openType='share' className=' cu-btn text-green bg-white'>
                    <Text className='cuIcon-forwardfill'>转发</Text>
                  </Button>
                )}
              </View>
            </View>
          </View>
        )}
        {show2Top && <GoTop />}
        {process.env.TARO_ENV != 'h5' && (
          <View className={`cu-modal  ${showAdBock ? 'show' : ''}`} onClick={this.hideAdBock}>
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
        )}
        <PageFooter />
      </View>
    )
  }
}
