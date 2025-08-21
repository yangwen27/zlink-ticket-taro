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
  Block
} from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import React, { Component } from 'react'
import {
  contentInfoUrl,
  fileUrl,
  contentCommentsUrl,
  contentAddCommentsUrl,
  contentLikeToggleUrl,
  createQrCode
} from '@utils/apis'
import { request } from '@utils/request'
import { drawText } from '@utils/util'
import Comments from '@components/comments'
import UserInfo from '@components/WxUserInfo'
import PageFooter from '@components/pageFooter'
import './content.scss'

export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      info: null,
      show2Top: false
    }
  }
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: '攻略' })
     let params = getCurrentInstance().router.params
     if (params.fromuser) {
       Taro.setStorageSync('fromuser', params.fromuser)
     }
    this.loadData()
  }
  onPullDownRefresh() {
    this.loadData()
  }
  loadData() {
    let params = getCurrentInstance().router.params
    if (params.id) {
      Taro.showLoading({ title: '...' })
      request(contentInfoUrl + params.id)
        .then((rsp) => {
          Taro.hideLoading()
          if (rsp.Code == 0) {
            Taro.setNavigationBarTitle({ title: rsp.Data.Title ||  rsp.Data.Name })
            this.setState({ info: rsp.Data })
          } else {
            Taro.showToast({ title: rsp.Msg || '获取失败', icon: 'none' })
          }
        })
        .catch(() => Taro.hideLoading())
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
  onPageScroll(res) {
    this.setState({ show2Top: res.scrollTop > 50 })
  }
  likeToggle = (e) => {
    e.stopPropagation()
     Taro.showLoading({ title: '...' })
    request(contentLikeToggleUrl + this.state.info.ID, {}, 'POST', true)
      .then((rsp) => {
        Taro.hideLoading()
        if (rsp.Code == 0) {
          let info = this.state.info
          if (info.Liked) {
            info.LikeCount--
            info.Liked = false
          } else {
            info.Liked = true
            info.LikeCount++
          }
          this.setState({ info: info })
        } else {
          Taro.showToast({ title: rsp.Msg, icon: 'none' })
        }
      })
      .catch(() => Taro.hideLoading())
  }
  goComments = (e) => {
    e.stopPropagation()

    if (this.state.showComments) {
      this.setState({ showComments: false })
      Taro.pageScrollTo({ selector: '.info-conver', duration: 300 })
    } else {
      this.setState({ showComments: true })
      Taro.pageScrollTo({ selector: '.Comments', duration: 300 })
    }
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
        (600 / result[0].width) * result[0].height * rate
      )
      ctx.drawImage(result[1].path, 480, 640, 100, 100)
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
      ctx.fillText(`${userInfo.nickName||''}分享了一篇美文`, 80, 45)
      ctx.fillText(`还有${this.state.info.LikeCount||99}人觉得很赞`, 80, 65)
      ctx.setFontSize(20)
      ctx.setFillStyle('#666666')
      ctx.fillText('长按查看', 490, 780)
      ctx.setFontSize(30)
      ctx.setFillStyle('#333333')
      let heightNext = drawText(ctx, `${this.state.info.Title}`, 10, 650, 650, 480, 35)
      ctx.setFontSize(20)
      heightNext = drawText(
        ctx,
        `${this.state.info.SubTitle}`,
        10,
        heightNext + 35,
        heightNext + 35,
        480,
        20
      )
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
  render() {
    let { info, show2Top, adImg, showAdBock } = this.state
    if (info == null) {
      return <View ></View>
    }
    return (
      <View style={{ height: '100vh' }}>
        <CustomBar
          showHome
          isBack
          title={info == null ? '帮助中心' : info.Title || info.Name}></CustomBar>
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
        <View
          className='info-conver'
          style={{ backgroundImage: `url(${fileUrl + info.PictureId})` }}>
          <View className='info-title'>{info.Title}</View>
          <View className='info-subtitle'>{info.SubTitle}</View>
        </View>
        {info == null ? (
          <Empty />
        ) : (
          <View className=''>
           <View className='padding bg-white'> <RichText  nodes={info.Contents}></RichText></View>
            <View className='Comments padding-bottom solid'>
              {info.Tickets.length > 0 && (
                <Block>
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
                </Block>
              )}
            </View>
            {process.env.TARO_ENV != 'h5' && (
              <Comments
                targetId={info.ID}
                addCommentUrl={contentAddCommentsUrl}
                listUrl={contentCommentsUrl}
              />
            )}
            {process.env.TARO_ENV != 'h5' && (
              <View>
                <View style={{ zIndex: 999, left: 0, right: 0 }} className='foot cu-bar bg-white'>
                  <Button
                    onClick={this.likeToggle}
                    className={`action  bg-white cu-btn 
                   ${info.Liked ? 'cuIcon-likefill text-red' : 'cuIcon-like texg-gray'}`}>
                    {info.LikeCount}
                  </Button>
                  <Button
                    onClick={this.goComments}
                    className='action  bg-white cu-btn  text-orange'>
                    <Text className=' cuIcon-message'></Text>
                    {info.CommentsCount}
                  </Button>
                  <UserInfo
                    btnClass='action  cu-btn bg-white text-green'
                    textIcon='cuIcon-link'
                    text='海报'
                    onData={this.makeAd}></UserInfo>
                  <Button openType='share' className=' cu-btn text-green bg-white'>
                    <Text className='cuIcon-forwardfill'>转发</Text>
                  </Button>
                </View>
              </View>
            )}
            {/* <CommentBar likeUrl='' addCommentUrl='' targetId=''></CommentBar> */}
          </View>
        )}
        {show2Top && <GoTop />}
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
        <PageFooter />
      </View>
    )
  }
}
