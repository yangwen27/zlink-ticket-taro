import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View } from '@tarojs/components'
import PropTypes from 'prop-types'

class CommentBar extends Component {
  constructor(props) {
    super(props)
    this.state = {
      isLike: false,
      showAdd: false,
      likeCount: 0,
      commentCount: 0
    }
  }

  componentDidMount() {
    console.log('this.state :>> ', this.state)
    console.log('this.props :>> ', this.props)
  }
  static options = {
    addGlobalClass: true
  }
  render() {
    let { likeUrl, addCommentUrl, targetId } = this.props
    console.log('this.state :>> ', this.state)
    return (
      <View>
        {/* <View style={{padding:'30px'}}></View>
            <View style={{zIndex:999,left:0,right:0}} className='foot cu-bar bg-white '>
                <View className='action text-orange'>评论</View>
                <View className='action text-orange'>点赞</View>
                <View className='action text-orange'>海报</View>
                <View className='action text-orange'>转发</View>
            </View> */}
      </View>
    )
  }
}
CommentBar.propTypes = {
  likeUrl: PropTypes.string.isRequired,
  addCommentUrl: PropTypes.string.isRequired,
  targetId: PropTypes.number.isRequired
}

export default CommentBar
