# Micro-Frontend and Modular Application Architecture Experience

## Overview

My experience with micro-frontends and related modular architectures
spans React, React Native, and enterprise application development. I
have worked with different ways of splitting applications into
independently owned or reusable parts, particularly where multiple
teams, products, cities, or white-label deployments need to share
functionality without tightly coupling the entire codebase.

The exact implementation has varied by project. My experience includes a
React Native micro-frontend approach, white-label application
architectures, modular monorepos, and frontend/API federation concepts.
I distinguish these approaches rather than treating every modular
architecture as a strict runtime micro-frontend implementation.

## Relevant commercial experience

### Accenture --- British Petroleum project

-   **Technology:** React Native.
-   **Architecture:** Micro-frontend / modular application approach.
-   **Context:** Enterprise mobile application development.
-   **My contribution:** Worked with the micro-frontend approach as part
    of the application architecture. My responsibilities generally
    covered my scope end-to-end, from architectural decisions and
    implementation through deployment.

This is the clearest example I recall of direct micro-frontend
experience. It was in a React Native context rather than a React web
application.

### Mobilly --- City Services platform

-   **Technology:** React web and mobile application ecosystem; Webpack
    was part of the frontend tooling.
-   **Context:** A city-services platform for multiple cities, serving
    residents and guests and covering services such as public transport
    and parking.
-   **Architecture:** I recall using Webpack Module Federation, although
    I cannot confidently place the exact implementation date or Webpack
    version.

The project is where I remember encountering the need for this kind of
frontend composition. In retrospect, I cannot verify that the
implementation was Webpack 5 Module Federation in 2018, so I would not
present that date or version as certain.

### EIS Ltd --- White-label applications

-   **Context:** Application development for white-label use cases.
-   **Architecture:** Similar modular architectural principles, with an
    emphasis on reusing and adapting application capabilities across
    branded deployments.
-   **My contribution:** Worked on the application architecture and
    implementation within my scope.

I would describe this as a related modular/white-label architecture
rather than claim it was necessarily a runtime React web micro-frontend
setup.

### Sapiens --- Modular platform and white-label architecture

-   **Context:** Enterprise platform development, including white-label
    application requirements.
-   **Architecture:** Worked with modular application structures and
    reusable packages.
-   **Around 2024:** Worked in a monorepo composed of independently
    built packages. This was not strictly a micro-frontend architecture,
    but package boundaries, reuse, and separation of concerns were
    important.

This experience is relevant to working in larger codebases where
independently developed parts need clear contracts and predictable
integration.

### Property-management CMS

-   **Approximate period:** Around 2019.
-   **Context:** CMS for a property-management company.
-   **Architecture:** Apollo Federation was used.

Apollo Federation is a GraphQL API composition approach, not a frontend
micro-frontend framework. It is relevant to my broader experience with
federated systems and independently developed domain services, but I do
not count it as direct frontend micro-frontend experience.

## Personal projects and architectural approach

I also maintain personal projects that demonstrate how I approach
modularity and separation of concerns:

-   [Robotics Lab](https://github.com/prudolfs/robotics-lab)
-   [QD Editor](https://github.com/prudolfs/qd-editor)

These projects do not strictly implement micro-frontends through
dedicated runtime integration packages. Instead, they use modular design
principles, including deep modules with shallow interfaces, to keep
responsibilities separated and reduce unnecessary coupling.

My current portfolio also demonstrates my more recent focus on
integrating AI capabilities into applications:

-   [Quantum
    Digital](https://quantum-digital.pukitis-rudolfs.workers.dev/)

## How I approach this type of architecture

Across these projects, the recurring engineering concerns have been:

-   Defining clear boundaries between application areas and modules.
-   Keeping interfaces focused while allowing modules to encapsulate
    meaningful functionality.
-   Reusing capabilities across products, platforms, or white-label
    deployments.
-   Managing integration points and dependencies between independently
    developed parts.
-   Taking ownership of work end-to-end, from architecture and
    implementation through deployment.
-   Adapting to the conventions and constraints of an existing codebase
    and delivery setup.

I have worked independently, in small teams, and in large enterprise
teams. My deployment experience ranges from self-hosted environments to
major cloud providers.

## Scope and distinctions

For accuracy, I distinguish the following experience:

  -----------------------------------------------------------------------
  Area                                My experience
  ----------------------------------- -----------------------------------
  React Native micro-frontend         Direct experience on the British
  approach                            Petroleum project at Accenture.

  React web micro-frontends with      I recall a Webpack Module
  runtime integration                 Federation use case on Mobilly's
                                      City Services project, but cannot
                                      currently verify the exact
                                      implementation details, date, or
                                      version.

  White-label modular application     Experience at EIS Ltd and Sapiens.
  architecture                        

  Independently built packages in a   Experience at Sapiens, around 2024;
  monorepo                            not strictly runtime
                                      micro-frontends.

  GraphQL federation                  Apollo Federation on a
                                      property-management CMS around
                                      2019; API composition, not frontend
                                      micro-frontends.

  Modular design in personal projects Deep modules and shallow interfaces
                                      in Robotics Lab and QD Editor; not
                                      strict micro-frontends.
  -----------------------------------------------------------------------

## Summary

I bring practical experience with modular application architecture
across React and React Native, including a clear React Native
micro-frontend example, white-label application development,
independently built packages, and federated systems.

My strongest directly recalled micro-frontend example is the British
Petroleum project at Accenture using React Native. I also recall a
Webpack Module Federation use case in the Mobilly City Services project,
but I cannot confidently verify its exact timeline or implementation
version. I would be transparent about that distinction.

Although the implementation details differ between projects, I am
comfortable understanding an existing architecture, identifying its
boundaries and integration contracts, and getting up to speed with the
specific tooling and conventions used by a team.
