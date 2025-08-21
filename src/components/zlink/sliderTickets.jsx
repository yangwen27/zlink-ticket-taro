import config from '@/settings'
import { dispatchAdd, dispatchClear, dispatchDel, dispatchQuickBuy } from '@actions/TicketCart'
import CustomBar from '@components/CustomBar'
import DateTimePicker from '@components/datetimepicker'
import PageFooter from '@components/pageFooter'
import TicketItem from '@components/tickets/ticketItem'
import {
  Block, Button, Form, Input, Text, View
} from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ticketListUrl } from '@utils/apis'
import { request } from '@utils/request'
import React, { Component } from 'react'
import { connect } from 'react-redux'
//import './index.scss'
//import { TicketItemGrid } from '../../components/tickets/ticketItem'

@connect((state) => state.TicketCart, {
  dispatchAdd,
  dispatchDel,
  dispatchClear,
  dispatchQuickBuy
})
export default class SliderTickets extends Component {
  static defaultProps = {
    configs: {}
  }
  constructor(props) {
    super(props)
    this.state = {
      sliders: []
    }
  
  }

  componentDidMount() {
    this.getSlider()
     console.log('slidertickets :>> componentDidMount')
  }
  getSlider() {
     console.log('slidertickets :>> getSlider')
    request(ticketListUrl, { Page: 1, Limit: 8, OnSlider: true }).then((rsp) => {
      if (rsp.Code == 0) {
        this.setState({ sliders: rsp.Data })
      }
      console.log('rsp :>> ', rsp);
    })
  }
  static options = {
    addGlobalClass: true
  }
  onAddToCart = (item) => {
    if (
      item.IdentityNoRequired ||
      item.CellPhoneRequired ||
      item.UserNameRequired ||
      item.CheckPlayDate
    )
      this.setState({ itemToBuy: item, showForm: true, itemAction: 'Cart' })
    else {
      this.props.dispatchAdd(item)
      Taro.showToast({ title: '加入购物车成功' })
    }
  }
  onQuickBuy = (item) => {
    if (
      item.IdentityNoRequired ||
      item.CellPhoneRequired ||
      item.UserNameRequired ||
      item.CheckPlayDate
    )
      this.setState({ itemToBuy: item, showForm: true, itemAction: 'Buy' })
    else {
      console.log('去快速购买页面 :>> ')
      this.props.dispatchQuickBuy(
        Object.assign(item, {
          userName: null,
          cellPhone: null,
          identity: null,
          playDate: null
        })
      )
      // Taro.redirectTo({ url: '/pages/ticket/quickbuy?id=' })
      Taro.navigateTo({
        url: '/pages/ticket/quickbuy'
      })
    }
  }
  hideForm = (e) => {
    e.stopPropagation()
    this.setState({ showForm: false, itemToBuy: null, itemAction: null })
  }
  dateChange = (e) => {
    console.log('e :>> ', e.current)
    this.setState({ selectDate: e.current })
  }
  doAdd = (e) => {
    e.stopPropagation()
    console.log('e :>> ', e)
    let form = e.detail.value
    // eslint-disable-next-line no-unused-vars
    for (let k in form) {
      if (form[k] == '') {
        Taro.showToast({ title: '请填写完整的购买信息', icon: 'none' })
        return
      }
      if (k == 'playDate') {
        let playDate = new Date(form[k])

        let now = new Date()
        let now2 = new Date(`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`)
        if (playDate < now2) {
          Taro.showToast({ title: '选择的游玩日期无效', icon: 'none' })
          return
        }
      }
    }
    if (this.state.itemAction == 'Cart') {
      let { playDate, identity, cellPhone, userName } = form
      this.props.dispatchAdd(this.state.itemToBuy, userName, cellPhone, identity, playDate)
      this.setState({ showForm: false, itemToBuy: null, itemAction: null })
      Taro.showToast({ title: '已加入购物车', icon: 'success' })
    } else if (this.state.itemAction == 'Buy') {
      let { playDate, identity, cellPhone, userName } = form
      let ff = {
        UserName: userName,
        Identity: identity,
        PlayDate: playDate,
        CellPhone: cellPhone
      }
      this.props.dispatchQuickBuy(Object.assign(this.state.itemToBuy, ff))
      Taro.navigateTo({
        url: '/pages/ticket/quickbuy'
      })
    }
  }
  onShareAppMessage() {
    return {
      title: config.AppName
    }
  }
  onShareTimeline() {
    return {
      title: config.AppName
    }
  }
  render() {
    let { itemToBuy, showForm, selectDate, sliders } = this.state

    return (
      <Block>
        {sliders &&
          sliders.map((v, index) => (
            <TicketItem
              className='bg-gray'
              index={index}
              onAddToCart={this.onAddToCart}
              onQuickBuy={this.onQuickBuy}
              item={v}
              key={v.ID}
            />
          ))}
        <View
          className={`cu-modal bottom-modal ${itemToBuy && showForm ? 'show' : ''}`}
          onClick={this.hideForm}>
          <Form
            className='cu-dialog text-left'
            onClick={(e) => e.stopPropagation()}
            onSubmit={this.doAdd}>
            <View className='cu-bar bt-gray justify-end solid-bottom'>
              <View className='content'>请填写购票信息</View>
              <View className='action' onClick={this.hideForm}>
                <Text className='cuIcon-close text-red'></Text>
              </View>
            </View>
            {itemToBuy && (
              <View className='padding-tb'>
                {itemToBuy.IdentityNoRequired && (
                  <View className='cu-form-group'>
                    <View className='title'>
                      <Text className='text-red'>*</Text>身份证号
                    </View>
                    <Input name='identity' placeholder='请输入身份证号码' />
                  </View>
                )}
                {itemToBuy.CellPhoneRequired && (
                  <View className='cu-form-group'>
                    <View className='title'>
                      <Text className='text-red'>*</Text>手机号码
                    </View>
                    <Input name='cellPhone' placeholder='请输入手机号码' />
                  </View>
                )}
                {itemToBuy.UserNameRequired && (
                  <View className='cu-form-group'>
                    <View className='title'>
                      <Text className='text-red'>*</Text>姓名
                    </View>
                    <Input name='userName' placeholder='请输入姓名' />
                  </View>
                )}
                {itemToBuy.CheckPlayDate && (
                  <View className='cu-form-group'>
                    <View className='title'>
                      <Text className='text-red'>*</Text>游玩日期
                    </View>
                    <Input className='hide' name='playDate' value={selectDate} />
                    <DateTimePicker initValue={selectDate} onOk={this.dateChange} />
                  </View>
                )}
              </View>
            )}
            <View className='cmd-btn flex '>
              <Button
                onClick={this.hideForm}
                formType='reset'
                className='cu-btn flex-sub padding-xl bg-orange'>
                取消
              </Button>
              <Button formType='submit' className='cu-btn flex-sub padding-xl  bg-cyan'>
                确定
              </Button>
            </View>
          </Form>
        </View>
        <PageFooter />
      </Block>
    )
  }
}
