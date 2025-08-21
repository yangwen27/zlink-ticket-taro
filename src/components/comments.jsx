import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View, Text, Input,Button, Form } from '@tarojs/components'
import PropTypes from 'prop-types'
import { request } from '@utils/request'
import CommentList from './commentList'

class Comments extends Component {
  constructor(props) {
    super(props)
    this.state = {
      list: [],
      newList: [],
      isShowAdd: false
    }
  }
  componentDidMount() {
    console.log('componentWillReceiveProps :>> ', this.props)
    if (!this.props.listUrl) {
      Taro.showToast({ title: '列表url无效', icon: 'none' })
    } else {
      Taro.showLoading({title:'加载中...'})
      request(this.props.listUrl, { TargetId: this.props.targetId })
        .then((rsp) => {
          Taro.hideLoading()
          this.setState({ list: rsp.Data })
        })
        .catch((err) => {
          Taro.hideLoading()
          console.log('err :>> ', err)
        })
    }
  }
  static options = {
    addGlobalClass: true
  }
  showAdddialog = (e) => {
    e.stopPropagation()
    this.setState({ isShowAdd: !this.state.isShowAdd })
  }
  onSubmit = (e) => {
    e.stopPropagation()
    let { Content } = e.detail.value
    if (!Content) {
      Taro.showToast({ title: '请输入评论内容', icon: 'none' })
      return
    }
    let req = {
      TargetId: this.props.targetId,
      Content: Content
    }
    Taro.showLoading({ title: '...' })
    request(this.props.addCommentUrl, { Entity: req }, 'POST', true).then((rsp) => {
      Taro.hideLoading()
      if (rsp.Code == 0) {
        let list = this.state.newList
        list.push(rsp.Data)
        this.setState({ newList: list })
      }
      this.setState({ isShowAdd: !this.state.isShowAdd })
      Taro.showToast({ title: rsp.Msg, icon: 'none' })
    }).catch(()=>{ Taro.hideLoading()})
  }
  render() {
    let { list, newList } = this.state
    return (
      <View style={{ paddingBottom: 64 }}>
        <View className='action text-bold padding text-xl'>回复</View>
        <View onClick={this.showAdddialog} className='round bg-gray padding-sm'>
          <Text className='cuIcon-message'></Text> 输入您的精彩评论
        </View>
        {newList &&
          newList.length > 0 &&
          newList.map((v) => (
            <CommentList
              targetId={this.props.targetId}
              addCommentUrl={this.props.addCommentUrl}
              item={v}
              key={v.ID}
            />
          ))}
        {list &&
          list.length > 0 &&
          list.map((v) => (
            <CommentList
              targetId={this.props.targetId}
              addCommentUrl={this.props.addCommentUrl}
              item={v}
              key={v.ID}
            />
          ))}
        <View
          onClick={this.showAdddialog}
          className={` cu-modal bottom-modal ${this.state.isShowAdd ? 'show' : ''}`}>
          <View onClick={(e) => e.stopPropagation()} className='cu-dialog '>
            <Form onSubmit={this.onSubmit}>
              <View className='flex padding text-left'>
                <Input
                  name='Content'
                  cursorSpacing='80px'
                  placeholder='输入你的精彩评论，不要造谣哦！'
                  style={{ flex: 1, height: '68px', fontSize: '28px' }}
                  className='bg-gray round padding-sm '
                />
                <Button formType='submit' className='cu-btn round bg-cyan'>
                  发送
                </Button>
              </View>
            </Form>
          </View>
        </View>
      </View>
    )
  }
}
Comments.propTypes = {
  listUrl: PropTypes.string,
  addCommentUrl: PropTypes.string.isRequired,
  targetId: PropTypes.number.isRequired
}
export default Comments
