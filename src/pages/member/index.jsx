import { dispatchInfo } from '@actions/MemberInfo'
import { dispatchSiteInfo } from '@actions/SiteInfo'
import CustomBar from '@components/CustomBar'
import PageFooter from '@components/pageFooter'
import TicketQr from '@components/tickets/TicketQr'
import { Block, Button, Navigator, OfficialAccount, OpenData, Text, View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { fileUrl, ticketOrderInfoUrl, checkInUrl } from '@utils/apis'
import { request} from '@utils/request'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo, dispatchSiteInfo }
)
export default class Index extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isShowTick: false
    }
  }
  componentDidShow() {
    this.props.dispatchInfo()
    this.props.dispatchSiteInfo()
    Taro.setNavigationBarTitle({ title: '我的账户' })

  }
  onPullDownRefresh() {
    this.props.dispatchInfo()
  }
  checkState() {
    if (this.state.isShowTick) {
      request(ticketOrderInfoUrl + this.props.info.LastTicket.ID, {}, 'GET').then((rsp) => {
        let curTicket = this.props.info.LastTicket
        if (rsp.Code == 0) {
          if (curTicket.UsedCount != rsp.Data.UsedCount) {
            this.props.dispatchInfo()
            Taro.showToast({ title: '检票成功' })
            this.setState({ isShowTick: false })
          } else {
            setTimeout(() => {
              this.checkState()
            }, 1200)
          }
        }
      })
    }
  }
  componentDidHide() {
    this.setState({ isShowTick: false })
  }
  showTicket = (e) => {
     e.stopPropagation()
    if (this.props.info && this.props.info.LastTicket) {
      this.setState({ isShowTick: true }, this.checkState)
    }
  }
  hideTicket = (e) => {
    e.stopPropagation()
    this.setState({ isShowTick: false })
  }

  doCheckIn = () => {
    request(checkInUrl).then((rsp) => {
      if (rsp.Code == 0) {
        Taro.showToast({ title: '签到成功' })
        this.props.dispatchInfo()
      } else {
        Taro.showToast({ title: rsp.Msg || '网络异常' })
      }
    })
  }
  render() {
    let { info,  } = this.props
    console.log('this.props :>> ', this.props)
    return (
      <View style={{ height: '100vh' }} className='index'>
        <CustomBar title='我的账户'></CustomBar>
        <View style={{ position: 'relative' }} className='flex flex-direction solid-top'>
          <View style={{ height: '25vh', position: 'relative' }} className=' padding  bg-cyan'>
            {info ? (
              <View className='flex align-center'>
                <View
                  style={{
                    backgroundImage: 'url(' + (fileUrl + info.PhotoId) + ')'
                  }}
                  className='cu-avatar lg round bg-blue'
                ></View>
                <View style={{ flex: 1 }} className='padding-left flex flex-direction'>
                  <View className=''>{info.Name}</View>
                  <View>{info.CellPhone}</View>
                </View>
                <Navigator hoverClass='none' url='/pages/member/setting'>
                  <Text className='cuIcon-settings'></Text>设置
                </Navigator>
                {info && !info.IsCheckIn && (
                  <View>
                    <Button
                      onClick={this.doCheckIn}
                      className='cu-btn bg-orange'
                      style={{
                        position: 'absolute',
                        bottom: '6vh',
                        left: '20px',
                        width: 'auto'
                      }}
                    >
                      签到领积分
                    </Button>
                  </View>
                )}
              </View>
            ) : (
              <View className='flex align-center'>
                {process.env.TARO_ENV == 'weapp' && (
                  <Block>
                    <View className='cu-avatar lg round bg-blue'>
                      <OpenData className='wx-userAvatar' type='userAvatarUrl' />
                    </View>
                    <Navigator url='/pages/login' style={{ flex: 1 }} className='padding-left flex flex-direction'>
                      <View className=''>
                        <OpenData type='userNickName' />
                      </View>
                      <View>点击登录</View>
                    </Navigator>
                  </Block>
                )}
                {process.env.TARO_ENV == 'swan' && (
                  <View className='flex'>
                    <View className='cu-avatar lg round bg-blue'>
                      <OpenData className='wx-userAvatar' type='userAvatarUrl' />
                    </View>
                    <Navigator url='/pages/login' style={{ flex: 1 }} className='padding-left flex flex-direction'>
                      <View className=''>
                        <OpenData type='userNickName' />
                      </View>
                      <View>点击登录</View>
                    </Navigator>
                  </View>
                )}
                {process.env.TARO_ENV == 'tt' && (
                  <Block>
                    <Navigator url='/pages/login' style={{ flex: 1 }} className='padding-left flex flex-direction'>
                      <View>点击登录</View>
                    </Navigator>
                  </Block>
                )}
              </View>
            )}
            <View
              style={{
                height: '10vh',
                bottom: '-5vh',
                left: '20px',
                right: '20px',
                position: 'absolute'
              }}
              className='bg-white shadow solid round'
            >
              <View style={{ height: '100%' }} className='flex justify-around align-center text-center'>
                <Navigator hoverClass='none' url='/pages/member/integral' className='flex-sub'>
                  <View>
                    <Text className=' text-bold'>{(info && info.Points) || 0}</Text>
                  </View>
                  <View>
                    <Text className='cuIcon-evaluate text-orange'></Text>
                    积分余额
                  </View>
                </Navigator>
                <Navigator hoverClass='none' url='/pages/member/commission' className='flex-sub'>
                  <View>
                    <Text className=' price text-bold'>{(info && info.CommissionAmount) || 0}</Text>
                  </View>
                  <View>
                    <Text className='cuIcon-recharge text-orange'></Text>
                    可用佣金
                  </View>
                </Navigator>
                <Navigator hoverClass='none' url='/pages/order/list' className='flex-sub'>
                  <View>
                    <Text className=' text-bold'>{(info && info.TicketCount) || 0}</Text>
                  </View>
                  <View>
                    <Text className='cuIcon-ticket text-orange'></Text>我的票据
                  </View>
                </Navigator>
              </View>
            </View>
          </View>
          <View style={{ height: '5vh' }}></View>
          <View className='cu-list grid col-3 shadow solid margin-top-sm'>
            <View onClick={this.showTicket} className='cu-item'>
              <View className='cuIcon-scan text-green'></View>
              <Text className='text-grey'>快速核验({info && info.LastTicket == null ? '无票' : '有票'})</Text>
            </View>
            <View className='cu-item'>
              <Navigator url='/pages/gifts/index' hoverClass='none' className='cu-item'>
                <View className='cuIcon-shopfill text-orange'></View>
                <Text className='text-grey'>积分商城</Text>
              </Navigator>
            </View>
            <View className='cu-item'>
              <Navigator url='/pages/member/wallet' hoverClass='none' className='cu-item'>
                <View className='cuIcon-pay text-yellow'></View>
                <Text className='text-grey'>{(info && info.WalletName) || '消费金'}</Text>
              </Navigator>
            </View>
          </View>
          <View style={{ flex: 1 }} className='bg-white '>
            <View className={`padding cu-list menu solid-bottom ${process.env.TARO_ENV == 'swan' ? 'myindex-menu' : ''}`}>
              <View className='cu-item arrow'>
                <Navigator url='/pages/member/myuser' hoverClass='none' className='content flex'>
                  <Text className='cuIcon-link'></Text>
                  <Text className='text-grey'>推广中心</Text>
                </Navigator>
              </View>

              <View className='cu-item arrow'>
                <Navigator hoverClass='none' url='/pages/member/giftlog' className='content'>
                  <Text className='cuIcon-choiceness'></Text>
                  <Text className='text-grey'>我的礼品</Text>
                </Navigator>
              </View>
              <View className='cu-item arrow'>
                <Navigator hoverClass='none' url='/pages/member/commission' className='content'>
                  <Text className='cuIcon-rechargefill'></Text>
                  <Text className='text-grey'>返佣记录</Text>
                </Navigator>
              </View>
              <View className='cu-item arrow'>
                <Navigator url='/pages/order/unpay' hoverClass='none' className='content'>
                  <Text className='cuIcon-ticket'></Text>
                  <Text className='text-grey'>未支付门票</Text>
                </Navigator>
              </View>
              {/*<View className='cu-item arrow'>
                <Navigator url='/pages/eshop/orders' hoverClass='none' className='content'>
                  <Text className='cuIcon-presentfill'></Text>
                  <Text className='text-grey'>特产订单</Text>
                </Navigator>
              </View>
               <View className='cu-item arrow'>
                <Navigator
                  url={`/pages/webpage?url=${siteInfo.WxHelpUrl}`}
                  hoverClass='none'
                  className='content'>
                  <Text className='cuIcon-question'></Text>
                  <Text className='text-grey'>使用帮助</Text>
                </Navigator>
              </View> */}
              {process.env.TARO_ENV == 'weapp' && (
                <View className='cu-item arrow'>
                  <Button openType='contact' className='content cu-btn'>
                    <Text className='cuIcon-service'></Text>
                    <Text className='text-grey'>联系客服</Text>
                    <Text className='text-grey text-sm'> </Text>
                  </Button>
                </View>
              )}
              {/* <View className='cu-item arrow'>
                <Navigator
                  url={`/pages/webpage?url=${siteInfo.WxAboutUrl}`}
                  hoverClass='none'
                  className='content'>
                  <Text className='cuIcon-global'></Text>
                  <Text className='text-grey'>企业信息</Text>
                </Navigator>
              </View> */}
            </View>
          </View>
        </View>
        {info && info.LastTicket && (
          <View className={`cu-modal ${this.state.isShowTick && 'show'}`} onClick={this.hideTicket}>
            <View onClick={(e) => e.stopPropagation()} className='cu-dialog'>
              <TicketQr item={info.LastTicket} />
            </View>
          </View>
        )}
        <PageFooter />
        <View style={{ height: '100px' }}>
          <View style={{ bottom: '0' }} className='float-bottom-btn'>
            {process.env.TARO_ENV == 'weapp' && (
              <OfficialAccount
                style='width:100%'
                onLoad={(e) => console.log('onLoad e :>> ', e)}
                onError={(e) => console.log('onError e :>> ', e)}
              ></OfficialAccount>
            )}
          </View>
        </View>
      </View>
    )
  }
}
