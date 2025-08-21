import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
import GoTop from '@components/GoTop'
import PageFooter from '@components/pageFooter'
import TicketQr from '@components/tickets/TicketQr'
import { Button, Form, Input, Navigator, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { ticketOrderInfoUrl, ticketOrderListUrl, ticketBindUrl } from '@utils/apis'
import { request } from '@utils/request'

export default class List extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isShowBind: false,
      Page: 0,
      Limit: 10,
      PageCount: 1,
      show2Top: false,
      CatId: null,
      Count: 0,
      list: [],
      tabIndex: 0,
      isUsed: null,
      avaliable: true
    }
  }
  componentDidMount(){
    Taro.setNavigationBarTitle({ title: '我的票据' })

  }
  componentDidShow() {
    this.resetData()
  }
  resetData() {
    this.setState(
      {
        Page: 0,
        Limit: 10,
        PageCount: 1,
        Count: 0,
        list: []
      },
      this.loadData
    )
  }
  onReachBottom() {
    this.loadData()
  }
  onPullDownRefresh() {
    this.resetData()
  }
  loadData() {
    if (this.state.Page >= this.state.PageCount) {
      return
    }
    let req = {
      Page: this.state.Page + 1,
      Limit: this.state.Limit,
      CatId: this.state.CatId,
      Available: this.state.avaliable,
      IsUsed: this.state.isUsed
    }
    Taro.showLoading({ title: '...' })
    request(ticketOrderListUrl, req, 'POST', true).then((rsp) => {
      Taro.hideLoading()
      if (rsp.Code == 0) {
        this.setState({
          list: this.state.list.concat(rsp.Data),
          Page: rsp.Page,
          PageCount: rsp.PageCount,
          Count: rsp.Count
        })
      } else {
        Taro.showToast({ title: rsp.Msg || '获取列表失败', icon: 'none' })
      }
    }).catch(()=>Taro.hideLoading())
  }
  checkState() {
    if (this.state.curTicket) {
      request(ticketOrderInfoUrl + this.state.curTicket.ID, {}, 'GET').then((rsp) => {
        let curTicket = this.state.curTicket
        if (rsp.Code == 0) {
          if (curTicket.UsedCount != rsp.Data.UsedCount) {
            let list = this.state.list
            list.forEach((v) => {
              if (v.ID == rsp.Data.ID) {
                v.UsedCount = rsp.Data.UsedCount
              }
            })
            Taro.showToast({ title: '检票成功' })
            this.setState({ isShowTick: false, curTicket: null, list: list })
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
    this.setState({ isShowTick: false, curTicket: null })
  }
  setTab = (index, e) => {
    e.stopPropagation()
    if (index == this.state.tabIndex) {
      return
    }
    if (index == 0) {
      this.setState({ avaliable: true, isUsed: null, tabIndex: 0 }, this.resetData)
    } else {
      this.setState({ avaliable: null, isUsed: true, tabIndex: 1 }, this.resetData)
    }
  }
  showTicketQr = (val, e) => {
    e.stopPropagation()
    this.setState({ isShowTick: true, curTicket: val }, this.checkState)
  }
  hideTicket = (e) => {
    e.stopPropagation()
    this.setState({ isShowTick: false, curTicket: null })
  }
  showBindDialog = (e) => {
    e.stopPropagation()
    this.setState({ isShowBind: this.state.isShowBind == true ? false : true })
  }
  doBind = (e) => {
    e.stopPropagation()
    console.log('e :>> ', e)
    let val = e.detail.value.Password
    if (val) {
      Taro.showLoading({ title: '...' })
      request(ticketBindUrl + val)
        .then((rsp) => {
          Taro.hideLoading()
          if (rsp.Code == 0) {
            Taro.showToast({ title: '绑定成功', icon: 'success' })
            this.setState({ isShowBind: false })
            this.resetData()
          } else {
            Taro.showToast({ title: rsp.Msg || '绑定失败', icon: 'none' })
          }
        })
        .catch(() => {
          Taro.hideLoading()
          Taro.showToast({ title: '系统异常', icon: 'none' })
        })
    } else {
      Taro.showToast({ title: '请输入票据密码', icon: 'none' })
    }
  }
  render() {
    let { list, Count, show2Top, tabIndex, isShowTick, curTicket, isShowBind } =
      this.state
    return (
      <View>
        <CustomBar isBack showHome title={`我的票据(${Count})`}></CustomBar>
        <View className='bg-white nav'>
          <View className='flex text-center align-center'>
            <View
              onClick={this.setTab.bind(this, 0)}
              className={`cu-item flex-sub ${tabIndex == 0 ? 'text-cyan cur' : ''}`}>
              有效
            </View>
            <View
              onClick={this.setTab.bind(this, 1)}
              className={`cu-item flex-sub ${tabIndex == 1 ? 'text-cyan cur' : ''}`}>
              已使用
            </View>
            <View onClick={this.showBindDialog} className='padding-lr'>
              <View className='cu-tag bg-red round'>密码激活</View>
            </View>
          </View>
        </View>
        {list.length == 0 ? (
          <Empty />
        ) : (
          <View className='cu-card article '>
            {list.map((v, index) => (
              <View
                style={{ animationDelay: `${index * 0.1}s` }}
                className='cu-item shadow animation-slide-left'
                key={v.ID}>
                <View className='title'>
                  <View className='text-cut'>{v.TicketName}</View>
                </View>
                <View className='content align-center'>
                  <View    className='desc flex-sub'>
                    <Navigator
                      hoverClass='none'
                      url={`/pages/order/info?id=${v.ID}`}
                      className='desc flex-sub'>
                      <View className='text-content' style={{ height: 'auto' }}>
                        <Text>{v.Intro}</Text>
                      </View>
                      <View className=''>剩余次数:{v.TotalCount - v.UsedCount}</View>
                      <View className='text-gray text-sm'> 查看详情...</View>
                    </Navigator>
                  </View>
                    <View
                      onClick={this.showTicketQr.bind(this, v)}
                      className='text-green align-center flex flex-direction'>
                      <View className='text-xxl '>
                        <Text className='cuIcon-qrcode'></Text>
                      </View>
                      {this.state.tabIndex == 0 ?'核销':'二维码'}
                    </View>
                </View>
              </View>
            ))}
          </View>
        )}
        {curTicket && (
          <View className={`cu-modal ${isShowTick && 'show'}`} onClick={this.hideTicket}>
            <View onClick={(e) => e.stopPropagation()} className='cu-dialog'>
              <TicketQr sid={curTicket.ID} item={curTicket} />
            </View>
          </View>
        )}
        <View className={`cu-modal ${isShowBind && 'show'}`} onClick={this.showBindDialog}>
          <View className='cu-dialog'>
            <View className='cu-bar'>
              <View className='action'>绑定票据</View>
              <View className='action' onClick={this.showBindDialog}>
                关闭
              </View>
            </View>
            <View className='text-left padding text-xl' onClick={(e) => e.stopPropagation()}>
              <Form onSubmit={this.doBind}>
                <View className='text-orange text-x'>
                  通过其他活动获得的票据密码可以在这里绑定激活
                </View>
                <View className='flex align-center padding-top '>
                  <View>密码:</View>
                  <Input
                    name='Password'
                    value={isShowBind ? '' : ''}
                    placeholder='请输入票据密码'
                  />
                </View>
                <View className='flex margin-top'>
                  <Button formType='reset' className='cu-btn  flex-sub'>
                    清空
                  </Button>
                  <View className='flex-sub'></View>
                  <Button formType='submit' className='cu-btn bg-cyan flex-sub'>
                    确定
                  </Button>
                </View>
              </Form>
            </View>
          </View>
        </View>
        {show2Top && <GoTop />}
        <PageFooter />
      </View>
    )
  }
}
