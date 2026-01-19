package com.worldtripclub.service;

import com.worldtripclub.dto.PostDto;
import com.worldtripclub.entity.Post;
import com.worldtripclub.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PostService {
    private final PostRepository postRepository;

    // 게시글 목록 조회
    public Page<PostDto> getAllPosts(Pageable pageable) {
        return postRepository.findAll(pageable)
                .map(this::convertToDto);
    }

    // 게시글 검색
    public Page<PostDto> searchPosts(String keyword, Pageable pageable) {
        return postRepository.findByTitleContainingOrContentContaining(keyword, keyword, pageable)
                .map(this::convertToDto);
    }

    // 게시글 상세 조회
    public PostDto getPostById(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("게시글을 찾을 수 없습니다."));
        
        // 조회수 증가
        post.setViewCount(post.getViewCount() + 1);
        postRepository.save(post);
        
        return convertToDto(post);
    }

    // 게시글 작성
    @Transactional
    public PostDto createPost(PostDto postDto) {
        Post post = Post.builder()
                .title(postDto.getTitle())
                .content(postDto.getContent())
                .author(postDto.getAuthor() != null ? postDto.getAuthor() : "익명")
                .viewCount(0)
                .build();
        
        Post savedPost = postRepository.save(post);
        return convertToDto(savedPost);
    }

    // 게시글 수정
    @Transactional
    public PostDto updatePost(Long id, PostDto postDto) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("게시글을 찾을 수 없습니다."));
        
        post.setTitle(postDto.getTitle());
        post.setContent(postDto.getContent());
        if (postDto.getAuthor() != null) {
            post.setAuthor(postDto.getAuthor());
        }
        
        Post updatedPost = postRepository.save(post);
        return convertToDto(updatedPost);
    }

    // 게시글 삭제
    @Transactional
    public void deletePost(Long id) {
        if (!postRepository.existsById(id)) {
            throw new RuntimeException("게시글을 찾을 수 없습니다.");
        }
        postRepository.deleteById(id);
    }

    // Entity to DTO 변환
    private PostDto convertToDto(Post post) {
        return PostDto.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .author(post.getAuthor())
                .viewCount(post.getViewCount())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .build();
    }
}
