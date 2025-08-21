import CustomBar from '@components/CustomBar'
import ImgUpload from '@components/ImgUpload'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { View, Text, Form, Input, Button } from '@tarojs/components'
import { request, updateToken } from '@utils/request'
import { updatePwdUrl, updateAvatarUrl, updateOauthBindUrl, updateMemberUrl } from '@utils/apis'
import { dispatchInfo } from '@actions/MemberInfo'
import { connect } from 'react-redux'
import PageFooter from '@components/pageFooter'

@connect((state) => state.MemberInfo, { dispatchInfo })
export default class Setting extends Component {
  constructor(props) {
    super(props)
    this.state = {
      showSetPwd: false,
      showSetAvatar: false,
      showSetName: false,
      imgs: []
    }
  }
  componentDidMount() {
    Taro.setNavigationBarTitle({ title: '账户设置' })
     if (this.props.info) {
       this.setState({ imgs: [this.props.info.PhotoId] })
     }
  }
  componentDidShow() {
   
  }
  componentDidHide() {}
  config = {
    navigationBarTitleText: '票务会员'
  }
  stopPropagation(e) {
    e.stopPropagation()
  }
  hideModal = (val, e) => {
    e.stopPropagation()
    if (val == 1) {
      console.log('val :>> ', val)
      this.setState({ showSetPwd: !this.state.showSetPwd })
    }
    if (val == 2) {
      this.setState({ showSetAvatar: !this.state.showSetAvatar })
    }
    if (val == 3) {
      this.setState({ showSetName: !this.state.showSetName })
    }
  }
  updatPwd = (e) => {
    let form = e.detail.value
    console.log('form >> ', form)
    if (!form.OldPwd || !form.NewPwd) {
      Taro.showToast({ title: '请输入密码', icon: 'none' })
      return
    }
    if (form.NewPwd != form.NewPwd2) {
      Taro.showToast({ title: '两次输入的新密码不一致', icon: 'none' })
      return
    }
   Taro.showLoading({ title: '...' })
    request(updatePwdUrl, form)
      .then((rsp) => {
        Taro.hideLoading()
        Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        if (rsp.Code == 0) {
          this.setState({ showSetPwd: false })
        }
      })
      .catch(() => Taro.hideLoading())
  }
  onUpload = (imgs, dels) => {
    if (imgs) {
      if (imgs.length > 0) {
        Taro.showLoading({ title: '...' })
        request(updateAvatarUrl + imgs[0]).then((rsp) => {
          Taro.hideLoading()
          Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
          if (rsp.Code == 0) {
            this.setState({ showSetAvatar: false,imgs:imgs })
          }
        }).catch(()=>Taro.hideLoading())
      }else{
        console.log('没有图片1？', imgs)
        this.setState({ imgs: [] })
      }
    }else{
       console.log('没有图片2？', imgs)
      this.setState({ imgs: [] })
    }
  }
  setName = (e) => {
    let form = e.detail.value
    if (form.Name == '') {
      Taro.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }
    Taro.showLoading({ title: '...' })
    request(updateMemberUrl, { Entity: form })
      .then((rsp) => {
         Taro.hideLoading()
        Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        if (rsp.Code == 0) {
          this.setState({ showSetName: false }, this.dispatchInfo)
        }
      })
      .catch(() => Taro.hideLoading())
  }
  wxBind = (e) => {
    e.stopPropagation()
    Taro.showModal({
      title: '确定要进行该操作吗？',
      content:
        '如果原来绑定过的将解除绑定，解绑后需要重新登录才能使用.\n原来没有绑定过的将绑定当前小程序，下次使用小程序时无需输入用户名密码登录',
      success: (res) => {
        if (res.confirm) {
          Taro.showLoading({ title: '...' })
          request(updateOauthBindUrl).then((rsp) => {
            Taro.hideLoading()
            Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
            if (rsp.Code == 0) {
              this.setState({ showSetName: false })
              if (rsp.Msg === '解绑成功') {
                updateToken(null)
                setTimeout(() => {
                  Taro.navigateTo({ url: '/pages/login' })
                }, 2000)
              }
            }
          }).catch(()=>Taro.hideLoading())
        }
      }
    })
  }
  render() {
    let {showSetAvatar, showSetPwd, imgs, showSetName } = this.state
    console.log('render showSetAvatar', showSetAvatar, imgs)
    let { info } = this.props
    return (
      <View style={{ height: '100vh' }} className='index'>
        <CustomBar isBack showHome title='账户设置'></CustomBar>
        <View style={{ position: 'relative' }} className='flex flex-direction solid-top'>
          <View style={{ flex: 1, paddingTop: '5vh' }} className='bg-white '>
            <View className='padding cu-list menu '>
              <View className='cu-item arrow'>
                <View onClick={this.hideModal.bind(this, 2)} className='content'>
                  <Text className='cuIcon-edit'></Text>
                  <Text className='text-grey'>上传头像</Text>
                </View>
              </View>
              <View className='cu-item arrow'>
                <View onClick={this.hideModal.bind(this, 3)} className='content'>
                  <Text className='cuIcon-edit'></Text>
                  <Text className='text-grey'>修改昵称</Text>
                </View>
              </View>
              <View className='cu-item arrow'>
                <View onClick={this.hideModal.bind(this, 1)} className='content'>
                  <Text className='cuIcon-edit'></Text>
                  <Text className='text-grey'>设置密码</Text>
                </View>
              </View>
              {process.env.TARO_ENV != 'h5' && (
                <View className='cu-item arrow'>
                  <View onClick={this.wxBind} className='content'>
                    <Text className='cuIcon-edit'></Text>
                    <Text className='text-grey'>绑定/解绑小程序</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
        <View
          className={`cu-modal text-black ${showSetPwd && 'show'}`}
          onClick={this.hideModal.bind(this, 1)}>
          <Form className='cu-dialog' onSubmit={this.updatPwd} onClick={this.stopPropagation}>
            <View className='cu-bar solid-bottom bg-gray'>
              <View className='action'>设置密码</View>
              <View className='action' onClick={this.hideModal.bind(this, 1)}>
                <Text className='cuIcon-close text-cyan'></Text>
              </View>
            </View>
            <View className='padding margin text-left'>
              <Input
                password
                name='OldPwd'
                className=' margin-top solid-bottom'
                value={showSetPwd ? '' : ''}
                placeholder='请输入原密码'
              />
              <Input
                password
                name='NewPwd'
                className=' margin-top solid-bottom'
                value={showSetPwd ? '' : ''}
                placeholder='请输入新密码'
              />
              <Input
                password
                name='NewPwd2'
                className=' margin-top solid-bottom'
                value={showSetPwd ? '' : ''}
                placeholder='请再次输入新密码'
              />
            </View>
            <View className='flex cmd-btn'>
              <Button
                formType='reset'
                onClick={this.hideModal.bind(this, 1)}
                className='flex-sub bg-orange'>
                取消
              </Button>
              <Button formType='submit' className='flex-sub bg-cyan'>
                确定
              </Button>
            </View>
          </Form>
        </View>
        <View
          className={`cu-modal text-black ${showSetAvatar && 'show'}`}
          onClick={this.hideModal.bind(this, 2)}>
          <View className='cu-dialog'>
            {showSetAvatar && (
              <ImgUpload images={imgs} onChange={this.onUpload} title='请上传头像' />
            )}
          </View>
        </View>
        <View
          className={`cu-modal text-black ${showSetName && 'show'}`}
          onClick={this.hideModal.bind(this, 3)}>
          <View className='cu-dialog'>
            <Form className='cu-dialog' onSubmit={this.setName} onClick={this.stopPropagation}>
              <View className='cu-bar solid-bottom bg-gray'>
                <View className='action'>设置昵称</View>
                <View className='action' onClick={this.hideModal.bind(this, 3)}>
                  <Text className='cuIcon-close text-cyan'></Text>
                </View>
              </View>
              <View className='padding margin text-left'>
                <Input name='' className=' margin-top solid-bottom' value={info.Name} disabled />
                <Input
                  name='Name'
                  className=' margin-top solid-bottom'
                  value={showSetName ? '' : ''}
                  placeholder='请输入新昵称'
                />
              </View>
              <View className='flex cmd-btn'>
                <Button
                  formType='reset'
                  onClick={this.hideModal.bind(this, 3)}
                  className='flex-sub bg-orange'>
                  取消
                </Button>
                <Button formType='submit' className='flex-sub bg-cyan'>
                  确定
                </Button>
              </View>
            </Form>
          </View>
        </View>
        <PageFooter />
      </View>
    )
  }
}
