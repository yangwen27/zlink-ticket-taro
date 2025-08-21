import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View, Text, Input, Textarea, Button, Form, Block } from '@tarojs/components'
import { fileUrl } from '@utils/apis'
import { request } from '@utils/request'
import CommentList2 from './commentList2'

class CommentList extends Component {
  constructor(props) {
    super(props)
    this.state = {
      newList: [],
      isShowAdd: false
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
      ParentId: this.props.item.ID,
      Content: Content
    }
    request(this.props.addCommentUrl, { Entity: req }).then((rsp) => {
      if (rsp.Code == 0) {
        let list = this.state.newList
        list.push(rsp.Data)
        this.setState({ newList: list })
      }
      this.setState({ isShowAdd: !this.state.isShowAdd })
      Taro.showToast({ title: rsp.Msg, icon: 'none' })
    })
  }
  render() {
    let { item } = this.props
    let { newList } = this.state
    if (!item) return <View></View>
    return (
      <Block>
        <View className='padding-left' style={{ position: 'relative' }}>
          <View className='flex margin-top align-center'>
            <View
              className='cu-avatar round sm'
              style={{ backgroundImage: `url(${fileUrl + item.AvatarId})` }}></View>
            <View style={{ flex: 1 }}>
              <Text className='text-bold text-cur padding-lr-sm'>{item.NickName}</Text>
              <Text>{item.CreateTime}</Text>
            </View>
            <View onClick={this.showAdddialog} className='text-xl'>
              <Text className='cuIcon-message'></Text>
            </View>
          </View>
          <View className='padding-left margin-left'>{item.Content}</View>
          <View>
            {newList &&
              newList.length > 0 &&
              newList.map((v) => (
                <CommentList2
                  targetId={this.props.targetId}
                  addCommentUrl={this.props.addCommentUrl}
                  item={v}
                  key={v.ID}
                />
              ))}
            {item.Children &&
              item.Children.length > 0 &&
              item.Children.map((v) => (
                <CommentList2
                  targetId={this.props.targetId}
                  addCommentUrl={this.props.addCommentUrl}
                  item={v}
                  key={v.ID}
                />
              ))}
          </View>
        </View>
        <View
          onClick={this.showAdddialog}
          className={`'cu-modal bottom-modal' ${this.state.isShowAdd ? 'show' : ''}`}>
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
      </Block>
    )
  }
}

export default CommentList
